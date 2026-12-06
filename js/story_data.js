const SCHEMA_VERSION = 2;

const LABELS = {
  stats: {
    str: "Strength",
    int: "Intellect",
    cha: "Charisma",
    agi: "Agility"
  },
  items: {
    family_seal: "Family Seal",
    master_dagger: "Masterwork Dagger",
    gold_pouch: "Heavy Gold Pouch",
    hunter_cloak: "Scout's Cloak",
    secret_letter: "Treason Letter",
    smuggler_pass: "Saltport Wax Pass",
    abbey_charter: "Aldric's Last Charter",
    gilded_token: "Gilded Company Token"
  },
  flags: {
    avenger: "Swore Vengeance for a Fallen House",
    seeker: "Walked the Road to Find a Lost Sibling",
    ambitious: "Vowed to Raise Your Own Banner",
    wanderer: "Chose the Path of a Free Blade",
    ambush_spotted: "Spotted the Rainy Crossroads Ambush",
    wounded_road: "Carried a Wound from the Rainy Crossroads Ambush",
    kael_alive: "Saved Council Scout Kael on the Road",
    faction_vane: "Marched Under Lord Vane's Iron Banner",
    faction_crow: "Sided with Black Crow's Thornwood Rebels",
    soldiers_loyal: "Earned the Loyalty of the Northern Veterans",
    spy_broken: "Broke the Captured Spy in Vane's Camp",
    camp_suspicion: "Drew Cold Suspicion Among Lord Vane's Officers",
    treason_proof: "Secured Sealed Proof of Lord Vane's Treason",
    secret_path: "Mapped the Hidden Culvert Beneath Ironhold",
    people_support: "Won the Support of the Border Villages",
    convoy_burned: "Watched the Border Grain Burn in the Sunken Lane",
    double_agent: "Crossed Enemy Lines as a Double Agent",
    harbor_intel: "Uncovered Vane's Mercenary Shipping Ledgers in Saltport",
    abbey_shortcut: "Followed Kael's Dry Passage into the Sunken Abbey",
    charter_found: "Recovered King Aldric's Lost Succession Charter",
    border_oath: "Won the Loyalty of Ashwood Border Keep",
    pass_flanked: "Charted the High Goat Track Above Black Pass",
    mercs_bought: "Won Over the Gilded Company at Black Pass",
    pass_mastered: "Broke the Midnight Ambush on Black Pass Bridge",
    steward_saved: "Saved the Eldest Steward from the Poisoned Goblet",
    council_fractured: "Watched Poison Fracture Ironhold's Council Before Dawn",
    web_spun: "Turned Both Factions' Envoys Against Each Other in Secret",
    inner_advantage: "Secured a Tactical Edge Inside Ironhold's Inner Defenses",
    council_swayed: "Swayed the Elders of the Ironhold Council",
    postern_open: "Unlocked Ironhold's Forgotten Postern Gate with Kael",
    wall_scouted: "Scouted Ironhold's Eastern Gatehouse Defenses",
    raid_succeeded: "Shattered the Gatehouse Line During the Siege",
    truce_brokered: "Forced a Ceasefire Amid the Burning Gate",
    gate_scarred: "Bore the Scars of the Burning Gatehouse Assault",
    citadel_saved: "Saved Ironhold's Winter Granaries and Civilians from the Flames",
    bane_of_vane: "Settled Your House's Blood Debt Face-to-Face with Lord Vane",
    bailey_pacified: "Outmaneuvered Both Warlords in Ironhold's Inner Bailey",
    mercy_shown: "Chose Mercy and Law Over Vengeance Before the Throne",
    iron_verdict: "Pronounced an Iron Verdict Over the Fallen Warlords"
  }
};

const CREATION = {
  baseStat: 2,
  maxStartStat: 6,
  steps: [
    {
      id: "father",
      prompt: "Who was your father?",
      options: [
        {
          id: "lord",
          label: "An Exiled Lord",
          description: "Raised among banners, courtly intrigue, and broken oaths.",
          stats: { cha: 2, int: 1 },
          items: ["family_seal"],
          setFlag: {}
        },
        {
          id: "smith",
          label: "A Border Blacksmith",
          description: "Forged in heat, iron, and relentless labor.",
          stats: { str: 2, agi: 1 },
          items: ["master_dagger"],
          setFlag: {}
        },
        {
          id: "merchant",
          label: "A Caravan Merchant",
          description: "Taught to read ledgers, roads, and men.",
          stats: { int: 2, cha: 1 },
          items: ["gold_pouch"],
          setFlag: {}
        },
        {
          id: "hunter",
          label: "A Royal Forester",
          description: "Trained to move unseen and strike first.",
          stats: { agi: 2, str: 1 },
          items: ["hunter_cloak"],
          setFlag: {}
        }
      ]
    },
    {
      id: "youth",
      prompt: "How did you spend your youth?",
      options: [
        {
          id: "arena",
          label: "In the Sparring Yards",
          description: "Steel and discipline shaped your stance.",
          stats: { str: 1, cha: 1 },
          items: [],
          setFlag: {}
        },
        {
          id: "abbey",
          label: "In the Abbey Library",
          description: "Maps, ciphers, and histories filled your mind.",
          stats: { int: 1, cha: 1 },
          items: [],
          setFlag: {}
        },
        {
          id: "docks",
          label: "On the Harbor Streets",
          description: "Quick feet kept you alive in the shadows.",
          stats: { agi: 1, int: 1 },
          items: [],
          setFlag: {}
        },
        {
          id: "guard",
          label: "In the City Watch",
          description: "You learned how to command men under pressure.",
          stats: { cha: 1, str: 1 },
          items: [],
          setFlag: {}
        }
      ]
    },
    {
      id: "motive",
      prompt: "What drove you onto the open road?",
      options: [
        {
          id: "revenge",
          label: "Vengeance for Your House",
          description: "You swore to make the traitors pay.",
          stats: { str: 1 },
          items: [],
          setFlag: { avenger: true }
        },
        {
          id: "brother",
          label: "Finding Your Lost Sibling",
          description: "Every rumor brings you closer to the truth.",
          stats: { int: 1 },
          items: [],
          setFlag: { seeker: true }
        },
        {
          id: "banner",
          label: "Raising Your Own Banner",
          description: "You intend to carve your name in stone.",
          stats: { cha: 1 },
          items: [],
          setFlag: { ambitious: true }
        },
        {
          id: "freedom",
          label: "Living as a Free Blade",
          description: "No lord or chain will ever own you.",
          stats: { agi: 1 },
          items: [],
          setFlag: { wanderer: true }
        }
      ]
    }
  ]
};

const STORY = {
  start: "s1_01",
  prologueTitle: "The Broken Realm",
  prologue:
    "Three winters have passed since King Aldric died without an heir, leaving the realm of Valen to bleed under rival banners. In the north, Lord Vane marches under iron law; in the forests, the rebel known as Black Crow sharpens blades for the poor. Between them lies Ironhold—the last fortress that can crown a ruler or bury a kingdom. You own no keep and wear no crown, yet the road ahead will decide who rules the ashes.",
  prologueSlides: [
    {
      id: "p1",
      eyebrow: "Prologue · Chapter I",
      title: "The King's Pyre",
      image: "assets/images/prologue_01.webp",
      fallbackImage: "assets/images/loc_ruins.webp",
      sound: "ashes",
      particles: "ash",
      text: "Three bitter winters have passed since King Aldric died without an heir, his last fever silencing the court before a successor could be named. When the royal funeral pyre finally collapsed into gray cinders, only a cracked iron crown remained upon the cold stone of Valen.\n\nWith the seven elders of the Council too fractured to command the marches, old treaties rotted overnight. Granaries emptied, border trade roads froze in mud and blood, and whispers spread that the king's own heir had never died by chance."
    },
    {
      id: "p2",
      eyebrow: "Prologue · Chapter II",
      title: "Two Banners, One Kingdom",
      image: "assets/images/prologue_02.webp",
      fallbackImage: "assets/images/loc_camp.webp",
      sound: "camp",
      particles: "ember",
      text: "From the frostbitten ridges of the north, Lord Vane marches beneath crimson standards and iron law—stripping border hamlets of their winter wheat, sealing the foggy harbor of Saltport, and murmuring with foreign sellswords beyond the mountain passes.\n\nDeep beneath the rain-soaked canopy of the Thornwood, the hooded rebel known as Black Crow answers iron with fire. Runaway smiths, starved farmers, and scarred deserters gather around smokeless pits, burning tax convoys and sharpening stolen steel for the poor.",
      factions: [
        { name: "Lord Vane", motto: "Iron Law · Northern Banners & Saltport Blockade", tone: "vane" },
        { name: "Black Crow", motto: "Thornwood Rebels · Stolen Steel for the Starved", tone: "crow" }
      ]
    },
    {
      id: "p3",
      eyebrow: "Prologue · Chapter III",
      title: "The Road to Ironhold",
      image: "assets/images/prologue_03.webp",
      fallbackImage: "assets/images/loc_road.webp",
      sound: "road",
      particles: "rain",
      text: "Between both armies looms Ironhold—the last granite fortress whose blackened seat can crown a sovereign or bury a kingdom in ash. From the rainy crossroads of Oakhaven to Saltport's wharves, the drowned arches of Ashwood Reach, and the frozen span of Black Pass, every road in Valen now converges on its gates.\n\nYou own no keep and wear no crown, {name}. Yet in a realm where every oath has a price, the choices you make along the muddy road ahead will decide who survives the winter—and who rules the ashes.",
      motiveLines: {
        avenger: "Every mile toward those dark towers brings you closer to the traitors who burned your house—and no banner will shield them when the debt comes due.",
        seeker: "Somewhere beyond those rain-slicked crossroads, hidden behind forged seals and whispered ciphers, lies the truth of your lost sibling.",
        ambitious: "Let the old lords bleed over yesterday's crests—you walk this road to outlast them all and carve your own name into Ironhold's stone.",
        wanderer: "No lord owns your oath and no chain binds your wrist; only cold steel, sharp eyes, and the open road will carry you through the storm."
      }
    }
  ],
  nodes: {
    // ==========================================
    // ACT 1: THE ROAD TO OAKHAVEN
    // ==========================================
    s1_01: {
      act: "Act I · Scene 1 / 4",
      title: "Rainy Crossroads",
      image: "assets/images/loc_road.webp",
      sound: "road",
      text: "Cold autumn rain turns the Ironhold trade road into ankle-deep mud, {name}. Ahead of you, the lead merchant wagon sinks to its axle, halting the caravan in a narrow hollow. The drivers curse and whip the mules, yet the pine ridge above the road has gone unnaturally quiet. Something is moving behind the wet branches.",
      extraText: [
        {
          when: { item: "family_seal" },
          text: "Beneath your travel-stained cloak, the weight of your family seal reminds you why you ride among common merchants instead of under your own banner."
        },
        {
          when: { item: "master_dagger" },
          text: "Your calloused hand rests on the dagger you forged at the border—iron never lies, even when lords do."
        },
        {
          when: { item: "gold_pouch" },
          text: "You know the Ironhold trade road well; caravans do not halt in a hollow this quiet by mere bad luck."
        },
        {
          when: { item: "hunter_cloak" },
          text: "Wrapped in your scout's cloak, you read the sudden silence in the pines long before the drivers do."
        }
      ],
      choices: [
        {
          id: "s1_01_a",
          label: "Scan the treeline for signs of an ambush.",
          check: {
            stat: "int",
            threshold: 4,
            success: {
              text: "Through the driving rain, you catch the dull glint of iron arrowheads tucked behind the pines. You bark a warning across the mud, giving the guards precious seconds to draw steel before the trap springs.",
              reward: { stats: { int: 1 } },
              setFlag: { ambush_spotted: true },
              nextNode: "s1_02"
            },
            fail: {
              text: "Rain stings your eyes and blurs the treeline into a wall of gray shadows. By the time you hear the creak of drawn bowstrings, the ambush is already upon you.",
              reward: {},
              setFlag: {},
              nextNode: "s1_02"
            }
          }
        },
        {
          id: "s1_01_b",
          label: "Put your shoulder to the wagon wheel and haul it clear.",
          resultText: "You plant your boots deep in the mire and heave against the iron-rimmed wheel until the oak axle groans free. Before the mules can pull the cart clear of the hollow, dark shapes burst from the pines above.",
          reward: { stats: { str: 1 } },
          setFlag: {},
          nextNode: "s1_02"
        },
        {
          id: "s1_01_c",
          label: "Steady the panicked drivers and form a defensive line.",
          check: {
            stat: "cha",
            threshold: 4,
            success: {
              text: "Your voice cuts cleanly through the panic, pulling the drivers back from flight. They lock the wagons into a tight barricade and grip whatever staves and knives they carry.",
              reward: { stats: { cha: 1 } },
              setFlag: {},
              nextNode: "s1_02"
            },
            fail: {
              text: "Your orders vanish beneath the thunder and the shouts of terrified merchants. Horses rear in their harnesses, leaving the caravan wide open as shapes step from the trees.",
              reward: {},
              setFlag: {},
              nextNode: "s1_02"
            }
          }
        }
      ]
    },

    s1_02: {
      act: "Act I · Scene 2 / 4",
      title: "Bandit Ambush",
      image: "assets/images/loc_road.webp",
      sound: "road",
      text: "A dozen ragged deserters burst from the wet brush, wearing rusted mail and notched steel. Two archers drop to one knee along the ridge while a scarred captain steps into the mud, blade raised toward the lead wagon. 'Drop the cargo and live,' he shouts over the rain. The merchants freeze, looking to you as the bowstrings creak tighter.",
      extraText: [
        {
          when: { flag: "ambush_spotted" },
          text: "Because you caught their ambush early, your stance is already set and the caravan guards hold a tight line beside you."
        }
      ],
      choices: [
        {
          id: "s1_02_a",
          label: "Dart through the arrow volley and flank the archers on the ridge.",
          combat: {
            stat: "agi",
            threshold: 5,
            bonusItem: "hunter_cloak",
            success: {
              text: "You slip low beneath the whistling shafts, boots finding purchase in the wet pine needles. Before the bowmen can nock a second arrow, you scatter them down the slope and break the ambush.",
              reward: { stats: { agi: 1 } },
              setFlag: {},
              nextNode: "s1_03"
            },
            fail: {
              text: "The slick mud steals your footing mid-stride, and a broadhead grazes your shoulder as you dive behind a boulder. You survive the volley, though the raiders press the caravan hard before finally withdrawing.",
              reward: {},
              setFlag: { wounded_road: true },
              nextNode: "s1_03"
            }
          }
        },
        {
          id: "s1_02_b",
          label: "Bluff that Lord Vane's outriders are cresting the hill behind you.",
          check: {
            stat: "cha",
            threshold: 4,
            success: {
              text: "You point back down the mist-choked road and bark orders as if signaling heavy cavalry. At the name of Lord Vane, half the deserters lose their nerve and melt back into the trees, forcing their captain to sound retreat.",
              reward: { stats: { cha: 1 } },
              setFlag: {},
              nextNode: "s1_03"
            },
            fail: {
              text: "The scarred captain spits into the mud and laughs at the empty road behind you. With your bluff broken, the raiders surge forward and leave a jagged cut across your arm before finally retreating.",
              reward: {},
              setFlag: { wounded_road: true },
              nextNode: "s1_03"
            }
          }
        },
        {
          id: "s1_02_d",
          label: "Rush the bandit captain with your masterwork dagger before he can signal.",
          requires: { item: "master_dagger" },
          resultText: "You close the distance in three muddy strides, catching the captain's broadsword on your forged hilt and driving the edge past his guard. Bleeding and stunned, he barks a retreat before his archers can loose a single shaft.",
          reward: { stats: { str: 1 } },
          setFlag: {},
          nextNode: "s1_03"
        },
        {
          id: "s1_02_c",
          label: "Hold the line beside the wagons and weather their charge.",
          resultText: "You brace beside the iron-bound spokes and meet the raiders with cold patience. Finding the wagons harder to crack than starving farmers, the deserters grab a single crate of salt pork and melt back into the rain.",
          reward: {},
          setFlag: {},
          nextNode: "s1_03"
        }
      ]
    },

    s1_03: {
      act: "Act I · Scene 3 / 4",
      title: "The Wounded Scout",
      image: "assets/images/loc_road.webp",
      sound: "road",
      text: "As the last deserters vanish into the mist, a ragged groan rises from the roadside ditch. Half-buried in the ferns lies a young scout wearing the iron-gray tunic of the Ironhold Council. A black-fletched crossbow bolt juts from beneath his collarbone—far too clean and heavy to belong to starving bandits. He grips your wrist with trembling fingers and whispers, 'Kael... tell the Council... Vane's road is not safe.'",
      extraText: [
        {
          when: { flag: "wounded_road" },
          text: "Your own torn sleeve still aches from the ambush, making the pale scout's quiet grit all the harder to look away from."
        }
      ],
      choices: [
        {
          id: "s1_03_a",
          label: "Snap the shaft cleanly, pack the wound, and bind his chest before he bleeds out.",
          check: {
            stat: "int",
            threshold: 4,
            success: {
              text: "Working with steady hands, you clear the iron head without tearing the artery and pack the wound with boiled linen from a supply crate. Kael's breathing steadies as you lift him onto the rear wagon, his eyes locking onto yours in silent debt.",
              reward: { stats: { int: 1 } },
              setFlag: { kael_alive: true },
              nextNode: "s1_04"
            },
            fail: {
              text: "The bolt is lodged deeper than you judged, and fresh crimson floods through your makeshift bandages before you can tie them off. By the time the caravan rolls forward, Kael's grip goes slack in the mud.",
              reward: {},
              setFlag: {},
              nextNode: "s1_04"
            }
          }
        },
        {
          id: "s1_03_b",
          label: "Pay the caravan's surgeon from your gold pouch to tend Kael and spare a dry cart.",
          requires: { item: "gold_pouch" },
          consumeItem: "gold_pouch",
          resultText: "You press the heavy coin pouch into the surgeon's palm without haggling. Working by lantern light, he extracts the black bolt cleanly and secures Kael a dry corner in the supply cart—leaving your belt lighter, yet earning a living witness.",
          reward: { stats: { cha: 1 } },
          setFlag: { kael_alive: true },
          nextNode: "s1_04"
        },
        {
          id: "s1_03_c",
          label: "Check his belt for a trail map and push the caravan on before nightfall.",
          resultText: "You slip a waxed road chart from his belt pouch and whisper a brief prayer before leaving the ditch behind. The caravan makes Oakhaven before dark, though Kael's final whisper lingers in the cold air.",
          reward: { stats: { agi: 1 } },
          setFlag: {},
          nextNode: "s1_04"
        }
      ]
    },

    s1_04: {
      act: "Act I · Scene 4 / 4",
      title: "The Oakhaven Crossroads",
      image: "assets/images/loc_tavern.webp",
      sound: "tavern",
      text: "By dusk the caravan reaches Oakhaven, a timber border town clinging to the crossroads before Ironhold. Peace lasts scarcely an hour. Torchlight floods the square as Lord Vane's northern garrison raids the tavern cellars for hidden rebel steel, shoving townsfolk into the rain. From the rooftops, Black Crow's cloaked fighters answer with pitch torches, setting a grain cart ablaze as steel rings across the cobbles. In the burning square, {name}, neutrality runs out.",
      extraText: [
        {
          when: { flag: "avenger" },
          text: "Seeing armed banners burn another helpless square stirs the old vow in your chest; neutrality died the day your house fell."
        }
      ],
      choices: [
        {
          id: "s1_04_a",
          label: "Stand beside Lord Vane's captain and restore iron order in the square.",
          resultText: "You form up beside the northern halberdiers and help drive the rooftop raiders back into the dark alleys. Impressed by your composure amid the flames, Vane's captain orders a mount brought forward to take {name} to the northern war camp.",
          reward: {},
          setFlag: { faction_vane: true },
          nextNode: "s2_a1"
        },
        {
          id: "s1_04_b",
          label: "Slip through the burning alleys with Black Crow's rebels into the woods.",
          resultText: "You drag a cornered tavern hand clear of the halberds and vanish through a smoking lane beside two hooded rebels. By midnight, the pine canopy of the Thornwood closes overhead as they lead {name} toward Black Crow's hollow.",
          reward: {},
          setFlag: { faction_crow: true },
          nextNode: "s2_b1"
        }
      ]
    },

    // ==========================================
    // ACT 2 - PATH A: LORD VANE (IRON DISCIPLINE)
    // ==========================================
    s2_a1: {
      act: "Act II · Lord Vane's Camp (1 / 3)",
      title: "The Northern Camp",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "Lord Vane's war camp stretches across a bleak ridge overlooking the valley—row upon row of gray tents, sharpened stakes, and silent sentries. As a newcomer, you draw cold stares from veterans who have bled under Vane's banner for three winters. Near the ration wagons, exhausted levies begin shouting over spoiled bread while Vane's captains watch closely to see how you handle unrest.",
      extraText: [],
      choices: [
        {
          id: "s2_a1_a",
          label: "Step onto a supply crate and rally the restless levies back into order.",
          check: {
            stat: "cha",
            threshold: 5,
            success: {
              text: "You speak plainly of winter marches and shared survival, turning their anger away from the quartermaster and back toward the fortress ahead. Even the hardened sergeants lower their hands from their hilts and nod in quiet respect.",
              reward: { stats: { cha: 1 } },
              setFlag: { soldiers_loyal: true },
              nextNode: "s2_a2"
            },
            fail: {
              text: "A burly spearman jeers at your outsider accent, and the officers have to wade in with ash-wood staves to break the crowd. You keep your place in camp, though the men still treat you as a stranger.",
              reward: {},
              setFlag: {},
              nextNode: "s2_a2"
            }
          }
        },
        {
          id: "s2_a1_b",
          label: "Enter the mud sparring ring and humble the camp's loudest veteran.",
          combat: {
            stat: "str",
            threshold: 5,
            success: {
              text: "You absorb a heavy wooden blow on your forearm, pivot inside his guard, and drive him flat into the wet clay. A roar rises from the watching levies, and word spreads through the tents that you can hold a line.",
              reward: { stats: { str: 1 } },
              setFlag: { soldiers_loyal: true },
              nextNode: "s2_a2"
            },
            fail: {
              text: "The veteran fights dirty, catching your ribs with a pommel strike that leaves you gasping in the mud. The camp laughs it off, and you walk back to your tent with bruised pride.",
              reward: {},
              setFlag: {},
              nextNode: "s2_a2"
            }
          }
        },
        {
          id: "s2_a1_c",
          label: "Keep your silence and take the cold midnight watch along the palisade.",
          resultText: "You leave the shouting to the sergeants and spend the freezing hours walking the muddy palisade with a borrowed spear. Nobody cheers your name at dawn, yet the officers note that you follow orders without complaint.",
          reward: {},
          setFlag: {},
          nextNode: "s2_a2"
        }
      ]
    },

    s2_a2: {
      act: "Act II · Lord Vane's Camp (2 / 3)",
      title: "The Captured Spy",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "Before dawn, outriders drag a hooded courier into the provost tent, caught sketching the camp's eastern earthworks. He carries a merchant's travel pass stamped in Ironhold, yet his boots are caked with Thornwood moss. Lord Vane leaves you alone with the lantern and the prisoner, ordering you to find out who sent him—and what he heard.",
      extraText: [],
      choices: [
        {
          id: "s2_a2_a",
          label: "Cross-examine his route dates and expose the forgery in his travel pass.",
          check: {
            stat: "int",
            threshold: 5,
            success: {
              text: "You lay out the contradictions between the council wax seal and the river toll marks until his story collapses. Shaken, he blurts out that Vane's own cipher ledger hides a secret payment made to southern sellswords.",
              reward: { stats: { int: 1 } },
              setFlag: { spy_broken: true },
              nextNode: "s2_a3"
            },
            fail: {
              text: "The prisoner meets every question with rehearsed merchant chatter and refuses to slip. When the provost returns at dawn, you have nothing more than suspicion to show for the night.",
              reward: {},
              setFlag: { camp_suspicion: true },
              nextNode: "s2_a3"
            }
          }
        },
        {
          id: "s2_a2_b",
          label: "Overturn the table and break his nerve with sheer intimidation.",
          check: {
            stat: "str",
            threshold: 5,
            bonusItem: "master_dagger",
            success: {
              text: "The oak table splinters against the tent pole, and your grip pins his collar before he can steady his breath. Terrified, he mutters a warning about a hidden contract inside Vane's command ledger.",
              reward: { stats: { str: 1 } },
              setFlag: { spy_broken: true },
              nextNode: "s2_a3"
            },
            fail: {
              text: "He spits blood onto your boots and refuses to speak another word, no matter how hard you press. The provost drags him back to the stockade with his secrets still intact.",
              reward: {},
              setFlag: { camp_suspicion: true },
              nextNode: "s2_a3"
            }
          }
        },
        {
          id: "s2_a2_c",
          label: "Turn the prisoner back over to Vane's officers without pressing further.",
          resultText: "You extinguish the lantern and wave the provost guards back inside. The courier is dragged away into the rain with his secrets locked behind bruised lips, leaving you clean of blood—and blind to what he knew.",
          reward: {},
          setFlag: {},
          nextNode: "s2_a3"
        }
      ]
    },

    s2_a3: {
      act: "Act II · Lord Vane's Camp (3 / 3)",
      title: "The Command Ledger",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "On the eve of the coastal supply march to Saltport, you are ordered to deliver vanguard tallies to Lord Vane's empty command tent. Beneath the rolled siege map sits a leather-bound ledger locked with a brass clasp, a half-burned wax letter tucked between its pages. The crest pressed into the wax belongs to a foreign mercenary company—the same blades that raided the border passes before the king's heir died.",
      extraText: [
        {
          when: { flag: "spy_broken" },
          text: "The captured spy's frantic whisper guides your eyes straight to the margin numbers—a simple date-shift cipher hiding the true names."
        },
        {
          when: { flag: "camp_suspicion" },
          text: "Because the spy kept his silence, Vane's officers still watch your errands through camp with narrowed eyes, giving you scarcely a minute alone."
        }
      ],
      choices: [
        {
          id: "s2_a3_a",
          label: "Break the date cipher in the margins and secure the sealed treason letter.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Line by line, the disguised supply figures resolve into gold transfers paid by Lord Vane to open the border pass and silence the royal heir. You slip the original sealed letter inside your tunic seconds before boots crunch outside the tent, then join the column bound for Saltport.",
              reward: { stats: { int: 1 }, items: ["secret_letter"] },
              setFlag: { treason_proof: true },
              nextNode: "s3_a1"
            },
            fail: {
              text: "The coded columns refuse to yield before voices approach the tent flap. You force the ledger shut empty-handed and fall in with the column marching toward Saltport.",
              reward: {},
              setFlag: {},
              nextNode: "s3_a1"
            }
          }
        },
        {
          id: "s2_a3_b",
          label: "Recognize your lost sibling's cipher mark and claim the sealed treason letter.",
          requires: { flag: "seeker" },
          resultText: "Your breath catches at the angled double-stroke beside the margin dates—the exact shorthand your sibling once taught you by hearthlight. Decoding Vane's mercenary payoff in seconds, you hide the sealed treason letter beneath your coat before marching out for Saltport.",
          reward: { stats: { int: 1 }, items: ["secret_letter"] },
          setFlag: { treason_proof: true },
          nextNode: "s3_a1"
        },
        {
          id: "s2_a3_c",
          label: "Rifle the flanking maps quickly and slip out before the sentries notice.",
          check: {
            stat: "agi",
            threshold: 5,
            success: {
              text: "Your fingers trace the supply routes in silence, memorizing every gap in Vane's coastal garrison before you melt back through the rear canvas unseen.",
              reward: { stats: { agi: 1 } },
              setFlag: {},
              nextNode: "s3_a1"
            },
            fail: {
              text: "A brass compass clatters against the map weight, forcing you to abandon the desk and step smoothly out the front flap before marching south to Saltport.",
              reward: {},
              setFlag: {},
              nextNode: "s3_a1"
            }
          }
        },
        {
          id: "s2_a3_d",
          label: "Leave the ledger undisturbed and march with Vane's column toward Saltport.",
          resultText: "You set the vanguard tallies neatly atop the rolled map and step back into the sleet without touching the brass clasp. Whatever sin lies inked inside Vane's ledger stays buried as the drums signal the march to Saltport.",
          reward: {},
          setFlag: {},
          nextNode: "s3_a1"
        },
        {
          id: "s2_a3_e",
          label: "[Defect] Tear the treason page free, slip past the palisade, and seek Saltport's rebels.",
          check: {
            stat: "agi",
            threshold: 5,
            bonusItem: "hunter_cloak",
            success: {
              text: "You rip the sealed contract clean from the spine, slice through the rear tent canvas, and vanish beyond the sentry fires. By dawn you ride hard for Saltport's lower docks—wearing Vane's secrets beneath your cloak as a double agent.",
              reward: { items: ["secret_letter"] },
              setFlag: { treason_proof: true, double_agent: true },
              nextNode: "s3_b1"
            },
            fail: {
              text: "A sentry spots your shadow at the ditch and looses an alarm horn before you can grab the wax sheet. You lose the hounds in the cold marsh with bruised knees and torn boots, reaching Saltport's docks empty-handed as a hunted turncoat.",
              reward: { stats: { agi: -1 } },
              setFlag: { double_agent: true },
              nextNode: "s3_b1"
            }
          }
        }
      ]
    },

    // ==========================================
    // ACT 2 - PATH B: BLACK CROW (SHADOW REBELLION)
    // ==========================================
    s2_b1: {
      act: "Act II · Black Crow Woods (1 / 3)",
      title: "The Thornwood Hollow",
      image: "assets/images/loc_forest.webp",
      sound: "forest",
      text: "Miles beneath the wet canopy of the Thornwood, Black Crow's followers huddle around smokeless charcoal pits—runaway smiths, starved farmers, and scarred deserters sharpening stolen pikes. Black Crow watches you from a fallen oak, hood drawn low over pale eyes. Vane's outriders are tightening their cordon around the woods, and the rebels need a clear way toward Ironhold.",
      extraText: [],
      choices: [
        {
          id: "s2_b1_a",
          label: "Scale the mossy ravine to chart an unseen smuggler's trail toward Ironhold.",
          check: {
            stat: "agi",
            threshold: 5,
            success: {
              text: "You move like mist across slick limestone ledges, bypassing two northern patrols without snapping a single twig. Beyond the waterfall, you uncover an overgrown culvert leading straight toward Ironhold's outer ridge.",
              reward: { stats: { agi: 1 } },
              setFlag: { secret_path: true },
              nextNode: "s2_b2"
            },
            fail: {
              text: "Loose shale gives way beneath your boots, alerting a distant patrol horn before you can map the far slope. You slip back to camp unharmed, but the hidden pass remains out of reach.",
              reward: {},
              setFlag: {},
              nextNode: "s2_b2"
            }
          }
        },
        {
          id: "s2_b1_c",
          label: "Draw your scout's cloak tight and ghost past Vane's pickets to map the hidden pass.",
          requires: { item: "hunter_cloak" },
          resultText: "Your mottled cloak melts into the wet ferns so completely that a northern outrider passes within three paces without turning his head. By dusk you return to the hollow with an unguarded stone culvert charted straight toward Ironhold.",
          reward: { stats: { agi: 1 } },
          setFlag: { secret_path: true },
          nextNode: "s2_b2"
        },
        {
          id: "s2_b1_b",
          label: "Stay in the hollow and drill spear formations with the raw recruits.",
          resultText: "You spend the afternoon turning frightened plowhands into something resembling a shield line, correcting grips until their knuckles bleed. Black Crow watches in silence from the fallen oak, offering a single sharp nod.",
          reward: { stats: { str: 1 } },
          setFlag: {},
          nextNode: "s2_b2"
        }
      ]
    },

    s2_b2: {
      act: "Act II · Black Crow Woods (2 / 3)",
      title: "The Tax Convoy",
      image: "assets/images/loc_forest.webp",
      sound: "forest",
      text: "At dusk, Black Crow springs a trap along the sunken lane where Vane's tax wagons haul winter wheat and silver stripped from the border hamlets. Iron-helmed guards lock shields around the lead cart while hollow-cheeked villagers watch in terror from the roadside ditches. Black Crow wants the wagons burned; the villagers are praying for the grain to survive the frost.",
      extraText: [],
      choices: [
        {
          id: "s2_b2_a",
          label: "Smash through the escort's shield wall at the front axle and claim the grain intact.",
          combat: {
            stat: "str",
            threshold: 5,
            bonusItem: "master_dagger",
            success: {
              text: "You drive shoulder-first into the center shield, splitting the escort line wide open before the torches can touch the sacks. The villagers rush in to haul away winter wheat, calling your name with fierce gratitude.",
              reward: { stats: { str: 1 } },
              setFlag: { people_support: true },
              nextNode: "s2_b3"
            },
            fail: {
              text: "The veteran guards hold firm against your charge, forcing a messy brawl in which half the grain sacks catch fire. The rebels escape with the silver, leaving the villagers weeping in the smoke.",
              reward: {},
              setFlag: { convoy_burned: true },
              nextNode: "s2_b3"
            }
          }
        },
        {
          id: "s2_b2_b",
          label: "Rally the frightened villagers to stand together and reclaim their stolen winter stores.",
          check: {
            stat: "cha",
            threshold: 5,
            success: {
              text: "Your call steadies the crowd, turning scattered onlookers into a wall of torches and pitchforks that drains the escorts' nerve. The guards throw down their spears, and the border hamlets swear their loyalty to your cause.",
              reward: { stats: { cha: 1 } },
              setFlag: { people_support: true },
              nextNode: "s2_b3"
            },
            fail: {
              text: "Fear of Vane's reprisals keeps the villagers rooted behind the hedgerows while the skirmish plays out. Black Crow seizes the silver chests and puts the wagons to the torch, leaving the common folk empty-handed in the dark.",
              reward: {},
              setFlag: { convoy_burned: true },
              nextNode: "s2_b3"
            }
          }
        },
        {
          id: "s2_b2_c",
          label: "Hold the rear flank against reinforcements while the rebels strip the wagons.",
          resultText: "You keep the sunken road sealed against Vane's lagging outriders until Black Crow signals withdrawal. The silver coffers vanish into the trees, though the villagers slip away into the dark without daring to speak your name.",
          reward: {},
          setFlag: {},
          nextNode: "s2_b3"
        }
      ]
    },

    s2_b3: {
      act: "Act II · Black Crow Woods (3 / 3)",
      title: "The Royal Courier",
      image: "assets/images/loc_forest.webp",
      sound: "forest",
      text: "On the final night before moving toward the supply docks of Saltport, rebel bowmen bring down a lone courier riding hard along the forest road. Strapped to his saddle lies a black-wax dispatch tube stamped with Lord Vane's private signet and a brass harbor pass. Inside, dense lines of military shorthand hide a secret pact—one Black Crow cannot read.",
      extraText: [
        {
          when: { flag: "seeker" },
          text: "Every sealed dispatch you break open feels like another step closer to the truth behind your lost sibling's disappearance."
        },
        {
          when: { flag: "convoy_burned" },
          text: "The acrid smell of scorched winter wheat still clings to the rebel cloaks, casting a grim shadow over the campfires."
        }
      ],
      choices: [
        {
          id: "s2_b3_a",
          label: "Decode Vane's military shorthand by firelight and uncover the treason pact.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Comparing the repeating seal marks to northern garrison tallies, you crack the code before midnight. The letter proves Vane bribed foreign mercenaries to break the border and murder the king's heir—explosive proof you tuck safely beneath your coat as the rebels head for Saltport.",
              reward: { stats: { int: 1 }, items: ["secret_letter"] },
              setFlag: { treason_proof: true },
              nextNode: "s3_b1"
            },
            fail: {
              text: "The cramped shorthand resists every key you try until the campfire dies to gray ash. You pocket the unreadable scraps and slip toward Saltport with Black Crow's scouts.",
              reward: {},
              setFlag: {},
              nextNode: "s3_b1"
            }
          }
        },
        {
          id: "s2_b3_b",
          label: "Track the courier's fresh trail back toward the ridge to map Vane's supply roads.",
          check: {
            stat: "agi",
            threshold: 5,
            success: {
              text: "Following the churned hoofprints through the pine mist, you reach an overlook above the Saltport road and count every wagon and banner before rejoining the rebels at the coast.",
              reward: { stats: { agi: 1 } },
              setFlag: {},
              nextNode: "s3_b1"
            },
            fail: {
              text: "A heavy downpour washes out the hoofprints before you reach the ridge, forcing you to turn back empty-handed and join the march down to Saltport.",
              reward: {},
              setFlag: {},
              nextNode: "s3_b1"
            }
          }
        },
        {
          id: "s2_b3_c",
          label: "Toss the unreadable pouch into the embers and slip down toward Saltport's docks.",
          resultText: "Black wax curls and spits in the charcoal pit until nothing remains of Vane's ciphers but gray ash. You tighten your sword belt as Black Crow's fighters extinguish the fires and move toward the foggy wharves of Saltport.",
          reward: {},
          setFlag: {},
          nextNode: "s3_b1"
        },
        {
          id: "s2_b3_d",
          label: "[Infiltrate] Don the courier's cloak and bluff your way into Vane's Saltport garrison.",
          check: {
            stat: "cha",
            threshold: 5,
            success: {
              text: "With the courier's gray mantle around your shoulders and his brass harbor pass tucked cleanly in your palm, you ride straight past Vane's outer pickets into Saltport's sea-gate—a rebel ghost walking inside the lion's keep.",
              reward: { items: ["smuggler_pass"] },
              setFlag: { double_agent: true },
              nextNode: "s3_a1"
            },
            fail: {
              text: "A sharp-eyed sergeant notices the fresh bloodstains along your saddlebag and confiscates the courier's pass at the barrier. You talk your way past arrest as a hired rider, yet cold suspicion trails you into Saltport.",
              reward: {},
              setFlag: { double_agent: true, camp_suspicion: true },
              nextNode: "s3_a1"
            }
          }
        }
      ]
    },

    // ==========================================
    // ACT 3 - PATH A: SALTPORT GARRISON
    // ==========================================
    s3_a1: {
      act: "Act III · Saltport Garrison (1 / 3)",
      title: "The Saltport Sea-Gate",
      image: "assets/images/loc_harbor.webp",
      sound: "harbor",
      text: "Salt wind and rotting kelp greet you at Saltport, the stone harbor town feeding Lord Vane's southern supply line. Northern halberdiers choke the sea-gate, confiscating salt fish and timber while furious sailors shove against the iron barricade. Behind the customs house, foreign galleys bob in the gray swell, unloading crates stamped with no house crest in Valen.",
      extraText: [
        {
          when: { flag: "double_agent" },
          text: "Walking under a borrowed oath beneath Vane's banners keeps your pulse steady and your fingers close to your hilt; one loose word here means the harbor gallows."
        },
        {
          when: { flag: "soldiers_loyal" },
          text: "A pair of northern sergeants who remember you from the ridge camp salute smartly and wave you past the customs queue."
        },
        {
          when: { flag: "camp_suspicion" },
          text: "The gate captain eyes your mud-caked boots a beat too long before letting you into the quay, murmuring to a clerk to watch where you go."
        }
      ],
      choices: [
        {
          id: "s3_a1_a",
          label: "Audit the customs clerk's harbor manifest to trace the unmarked foreign crates.",
          check: {
            stat: "int",
            threshold: 5,
            success: {
              text: "Beneath falsified herring weights, you uncover regular silver disbursements paying southern sellswords to land before the Ironhold siege. You memorize every ship name and captain's mark before the clerk notices.",
              reward: { stats: { int: 1 } },
              setFlag: { harbor_intel: true },
              nextNode: "s3_a2"
            },
            fail: {
              text: "The irritable clerk slams the ledger shut and barks for a patrol when you press too hard on the foreign tallies. You back down empty-handed, leaving sour muttering along the quay.",
              reward: { stats: { cha: -1 } },
              setFlag: {},
              nextNode: "s3_a2"
            }
          }
        },
        {
          id: "s3_a1_b",
          label: "Wade into the dockside brawl and force the rioting dockhands back with cold steel.",
          combat: {
            stat: "str",
            threshold: 5,
            bonusItem: "master_dagger",
            success: {
              text: "You disarm a drunken bosun in two clean strokes and shove the brawlers apart before blood can spill onto the flagstones. Both guards and dockhands give {name} a wide, wary berth.",
              reward: { stats: { str: 1 } },
              setFlag: {},
              nextNode: "s3_a2"
            },
            fail: {
              text: "An iron boat-hook clips your shoulder in the crush before the halberdiers restore order. You walk down to the inner wharf nursing a stiff, bruised arm.",
              reward: { stats: { str: -1 } },
              setFlag: {},
              nextNode: "s3_a2"
            }
          }
        },
        {
          id: "s3_a1_c",
          label: "Slip quietly along the seawall and count the watchtowers from the fog.",
          resultText: "You keep your hood low against the brine spray, tracing the guard rotations and the chain booms stretching across the harbor mouth without drawing a single officer's stare.",
          reward: {},
          setFlag: {},
          nextNode: "s3_a2"
        }
      ]
    },

    s3_a2: {
      act: "Act III · Saltport Garrison (2 / 3)",
      title: "The Sellsword Dock",
      image: "assets/images/loc_harbor.webp",
      sound: "harbor",
      text: "Down on the timber pier, a scarred southern mercenary captain leans against a salt barrel, tossing brass dice with two smugglers while his men unload siege ropes. A fast coastal caravel rocks quietly at the far mooring, its sails already half-unfurled for the midnight tide. The captain eyes your belt and grins, 'Everything in Saltport has a price—coin, steel, or the right word.'",
      extraText: [
        {
          when: { flag: "wanderer" },
          text: "The knotted rope hanging from the captain's lantern is an old free-blade harbor sign—proof these sailors answer to tide and coin, never to Lord Vane."
        }
      ],
      choices: [
        {
          id: "s3_a2_a",
          label: "Pay the captain from your gold pouch for Vane's debt tally and a wax harbor pass.",
          requires: { item: "gold_pouch" },
          consumeItem: "gold_pouch",
          resultText: "Gold rings sweet against the damp planks. The captain pockets your heavy pouch, slips you an official Saltport wax pass, and whispers the exact sum Lord Vane still owes the southern sellswords—a debt Vane cannot possibly pay.",
          reward: { items: ["smuggler_pass"] },
          setFlag: { harbor_intel: true },
          nextNode: "s3_a3"
        },
        {
          id: "s3_a2_b",
          label: "Answer the free-blade lantern sign in dock slang and claim safe harbor passage.",
          requires: { flag: "wanderer" },
          resultText: "Three quiet words of harbor cant wipe the grin off the captain's face and earn a sharp nod of brotherhood. He presses a stamped Saltport wax pass into your palm without asking a single copper.",
          reward: { items: ["smuggler_pass"] },
          setFlag: {},
          nextNode: "s3_a3"
        },
        {
          id: "s3_a2_c",
          label: "Buy a round of spiced rum and pry the captain loose about Vane's mercenary contract.",
          check: {
            stat: "cha",
            threshold: 6,
            success: {
              text: "Two mugs of dark rum loosen the captain's caution. He boasts that Vane's northern treasury is nearly dry—and that the southern blades will turn their coats the moment their coin runs late.",
              reward: {},
              setFlag: { harbor_intel: true },
              nextNode: "s3_a3"
            },
            fail: {
              text: "The captain drinks your rum, laughs at your probing questions, and offers nothing but tall tales about sea serpents before turning back to his dice.",
              reward: {},
              setFlag: {},
              nextNode: "s3_a3"
            }
          }
        },
        {
          id: "s3_a2_d",
          label: "Leave the sellswords to their dice and walk the pier before the fog thickens.",
          resultText: "You keep your distance from the mercenary barrels and step back into the salt mist as twilight swallows the harbor bells.",
          reward: {},
          setFlag: {},
          nextNode: "s3_a3"
        }
      ]
    },

    s3_a3: {
      act: "Act III · Saltport Garrison (3 / 3)",
      title: "The Midnight Pier",
      image: "assets/images/loc_harbor.webp",
      sound: "harbor",
      text: "Midnight bells toll through a blinding harbor squall. Below the stone steps, the southern caravel casts off its bowlines—the last ship leaving Valen before winter seals the strait. Above the quay, a single lantern burns in the locked harbor tax tower where Vane's coastal ciphers sit behind iron shutters. Behind you lies the dark inland road toward Ashwood Reach. Decide, {name}: sail away from a dying kingdom, gamble everything on the tower, or march back into the storm.",
      extraText: [],
      choices: [
        {
          id: "s3_a3_exile_pass",
          label: "[Leave Valen] Flash your Saltport wax pass, leap aboard the caravel, and sail into exile.",
          requires: { item: "smuggler_pass" },
          resultText: "The bosun checks the crimson wax stamp by storm-lantern and hauls you onto the wet oak deck as the mainsail snaps full. Saltport's torches shrink to pinpricks behind the stern while Valen's war fades into the spray.",
          reward: {},
          setFlag: {},
          nextNode: "end_exile"
        },
        {
          id: "s3_a3_exile_gold",
          label: "[Leave Valen] Toss your gold pouch to the captain and buy passage away from Valen forever.",
          requires: { item: "gold_pouch" },
          consumeItem: "gold_pouch",
          resultText: "The heavy purse lands cleanly in the captain's palm. Without a word he signals the helmsman, and the caravel surges past the breakwater—carrying {name} far beyond Lord Vane, Black Crow, and the ashes of Ironhold.",
          reward: {},
          setFlag: {},
          nextNode: "end_exile"
        },
        {
          id: "s3_a3_heist",
          label: "[High Risk: Capture Ends Journey] Scale the wet tax tower to steal Vane's harbor cipher chest.",
          combat: {
            stat: "agi",
            threshold: 6,
            bonusItem: "hunter_cloak",
            success: {
              text: "You climb the slick limestone drainpipe in the teeth of the gale, pry the shutter latch, and sweep Vane's coastal shipping ledgers plus a blank wax pass into your pack before vanishing across the rooftops toward Ashwood Reach.",
              reward: { items: ["smuggler_pass"] },
              setFlag: { harbor_intel: true },
              nextNode: "s4_01"
            },
            fail: {
              text: "A rusted iron bracket tears loose beneath your boot, plunging you onto the cobbles right between two harbor patrols. Before you can draw steel, halberd shafts pin your arms and heavy iron manacles snap shut around your wrists.",
              reward: {},
              setFlag: {},
              nextNode: "end_chains"
            }
          }
        },
        {
          id: "s3_a3_march",
          label: "Turn your back on the sea and take the muddy inland road toward Ashwood Reach.",
          resultText: "You watch the caravel's stern lantern vanish into the rain, then pull your cloak tight and strike east toward the flooded valleys of Ashwood Reach. Whatever waits before Ironhold, you will meet it on dry ground.",
          reward: {},
          setFlag: {},
          nextNode: "s4_01"
        }
      ]
    },

    // ==========================================
    // ACT 3 - PATH B: SALTPORT DOCKS & SMUGGLERS
    // ==========================================
    s3_b1: {
      act: "Act III · Saltport Docks (1 / 3)",
      title: "The Saltcellar Tavern",
      image: "assets/images/loc_harbor.webp",
      sound: "harbor",
      text: "Beneath a sagging sail-loft near the tide line lies the Saltcellar, a smoky cellar tavern where Black Crow's harbor contacts trade rumors with smugglers and runaway sailors. Tallow candles flicker over charts of Vane's blockade barges. Every conversation dies the moment you descend the wooden stairs, and half a dozen hands drop toward belt knives.",
      extraText: [
        {
          when: { flag: "double_agent" },
          text: "Word of a turncoat slipping out of Lord Vane's northern camp has already reached the docks—some eyes burn with greed for what you know, others with cold distrust."
        },
        {
          when: { flag: "people_support" },
          text: "A fisherman from the border hamlets recognizes your face from the grain road and mutters to the room that {name} fights for the common folk."
        },
        {
          when: { flag: "convoy_burned" },
          text: "Whispers of the scorched wheat wagons still sour the room; hungry dockworkers watch the rebel cloaks with bitter silence."
        }
      ],
      choices: [
        {
          id: "s3_b1_a",
          label: "Tap the free-blade harbor mark on the oak counter and claim a smuggler's pass.",
          requires: { flag: "wanderer" },
          resultText: "The scarred tavern keeper studies your knuckles, then reaches beneath the brine keg and slides a forged Saltport wax pass across the plank. 'Old road keeps old debts,' she murmurs.",
          reward: { items: ["smuggler_pass"] },
          setFlag: {},
          nextNode: "s3_b2"
        },
        {
          id: "s3_b1_b",
          label: "Address the wary smuggler captains and win their harbor seals for the cause.",
          check: {
            stat: "cha",
            threshold: 5,
            success: {
              text: "You remind them that Vane's blockade starves their boats just as surely as it starves the border villages. Grudging nods travel around the room, and the guildmaster hands you a clean Saltport wax pass.",
              reward: { stats: { cha: 1 }, items: ["smuggler_pass"] },
              setFlag: {},
              nextNode: "s3_b2"
            },
            fail: {
              text: "A gray-bearded skipper spits onto the sawdust and vows never to bleed for rebel banners. You keep your seat in the corner, but the smugglers lock their coffers tight.",
              reward: {},
              setFlag: {},
              nextNode: "s3_b2"
            }
          }
        },
        {
          id: "s3_b1_c",
          label: "Listen quietly beside the back stairs and piece together Vane's barge schedules.",
          check: {
            stat: "int",
            threshold: 5,
            success: {
              text: "Piecing together loose boasts from drunken dock-pilots, you map out the exact tide hours when Vane's foreign mercenary barges dock—and how thin their silver chest has grown.",
              reward: {},
              setFlag: { harbor_intel: true },
              nextNode: "s3_b2"
            },
            fail: {
              text: "Nothing rises above the clatter of dice cups except wild rumors and sailors' curses. You finish your mug with no firmer proof than when you entered.",
              reward: {},
              setFlag: {},
              nextNode: "s3_b2"
            }
          }
        },
        {
          id: "s3_b1_d",
          label: "Take a bowl of fish stew in the dark corner and wait for the ebb tide.",
          resultText: "You keep your eyes on the steaming wooden bowl and let the cellar noise wash over you until the rebel scout taps your shoulder for the night's work.",
          reward: {},
          setFlag: {},
          nextNode: "s3_b2"
        }
      ]
    },

    s3_b2: {
      act: "Act III · Saltport Docks (2 / 3)",
      title: "The Black Fleet",
      image: "assets/images/loc_harbor.webp",
      sound: "harbor",
      text: "At low tide, Vane's armored supply barge glides past the breakwater with dimmed lanterns, heavy with crossbow bolts, southern mercenary manifests, and tax silver bound for Ironhold. Black Crow's fighters crouch behind the wet pilings, waiting for your word before the harbor watch changes.",
      extraText: [],
      choices: [
        {
          id: "s3_b2_a",
          label: "Bribe the barge's nervous helmsman with your gold pouch for the cargo manifest and a wax pass.",
          requires: { item: "gold_pouch" },
          consumeItem: "gold_pouch",
          resultText: "Under cover of the fog, the helmsman trades Vane's sealed shipping ledger and a spare harbor pass for your heavy coin pouch—slipping away into the mist without a single blade drawn.",
          reward: { items: ["smuggler_pass"] },
          setFlag: { harbor_intel: true },
          nextNode: "s3_b3"
        },
        {
          id: "s3_b2_b",
          label: "Swim the black water beneath the hull, slice the mooring lines, and snatch the captain's log.",
          combat: {
            stat: "agi",
            threshold: 6,
            bonusItem: "hunter_cloak",
            success: {
              text: "You glide silently up the wet stern-post, drop the lone lookout without a splash, and seize the mercenary shipping ledger before cutting the barge adrift into the harbor shoals.",
              reward: { stats: { agi: 1 } },
              setFlag: { harbor_intel: true },
              nextNode: "s3_b3"
            },
            fail: {
              text: "An icy wave slams you against the barnacled pilings, tearing your breath away and alerting the deck guards. You drag yourself back onto the mudflat shivering and bruised.",
              reward: { stats: { agi: -1 } },
              setFlag: {},
              nextNode: "s3_b3"
            }
          }
        },
        {
          id: "s3_b2_c",
          label: "Torch a pitch skiff to scatter the guards while the rebels raid the armory crates.",
          combat: {
            stat: "str",
            threshold: 5,
            bonusItem: "master_dagger",
            success: {
              text: "You heave the flaming skiff straight against the pier guards' shield line, breaking their ranks long enough for the rebels to haul steel and arrows off into the alleys.",
              reward: { stats: { str: 1 } },
              setFlag: {},
              nextNode: "s3_b3"
            },
            fail: {
              text: "Wet salt timber refuses to catch quickly, and a heavy crossbow stock cracks against your ribs in the ensuing scramble before you pull back into the fog.",
              reward: { stats: { str: -1 } },
              setFlag: {},
              nextNode: "s3_b3"
            }
          }
        },
        {
          id: "s3_b2_d",
          label: "Stay hidden among the pilings and count the guard lanterns until the barge clears.",
          resultText: "You keep your steel sheathed while the dark hull groans against the mooring ropes, memorizing the patrol cadence without risking a premature alarm.",
          reward: {},
          setFlag: {},
          nextNode: "s3_b3"
        }
      ]
    },

    s3_b3: {
      act: "Act III · Saltport Docks (3 / 3)",
      title: "The Harbor Fog",
      image: "assets/images/loc_harbor.webp",
      sound: "harbor",
      text: "Iron alarm bells erupt across Saltport. Vane's garrison seals the upper streets with torch-lit pike lines, trapping every smuggler and rebel down by the sea mist. Ahead of you, a sleek smuggler's sloop slips its moorings for the open sea; to your left, the harbor commander's armored coach rattles past with shackled border hostages and dispatch chests; to your right lies the dry drainage ditch leading inland toward Ashwood Reach.",
      extraText: [],
      choices: [
        {
          id: "s3_b3_exile_pass",
          label: "[Leave Valen] Show your Saltport wax pass, board the smuggler's sloop, and leave Valen behind.",
          requires: { item: "smuggler_pass" },
          resultText: "The skipper glances once at the stamped pass and pulls you over the gunwale as oars bite the black water. Behind the stern, the clanging bells of Saltport die away beneath the open sea.",
          reward: {},
          setFlag: {},
          nextNode: "end_exile"
        },
        {
          id: "s3_b3_exile_wanderer",
          label: "[Leave Valen] Whistle up an old dockside skiff and vanish beyond the breakwater alone.",
          requires: { flag: "wanderer" },
          resultText: "No crown ever bought your oath, and no burning port will claim your bones. You untie a weathered fishing skiff beneath the fog, catch the offshore wind, and leave Valen's rival lords to fight over cinders.",
          reward: {},
          setFlag: {},
          nextNode: "end_exile"
        },
        {
          id: "s3_b3_ambush",
          label: "[High Risk: Capture Ends Journey] Ambush the commander's coach to free the hostages and seize his dispatches.",
          combat: {
            stat: "str",
            threshold: 6,
            bonusItem: "master_dagger",
            success: {
              text: "You vault from the fog onto the coach roof, cleave the harness reins, and cut the escort down before the pike line can close. The freed border folk scatter into the hills singing {name}'s name while you snatch Vane's harbor dispatches and flee east toward Ashwood Reach.",
              reward: {},
              setFlag: { harbor_intel: true, people_support: true },
              nextNode: "s4_01"
            },
            fail: {
              text: "The commander's armored guard holds the narrow alley like an iron vise, snapping your weapon aside as pike shafts close in from both ends. Bruised and outmatched, you are hauled in chains onto the prison wagon bound for Ironhold's cells.",
              reward: {},
              setFlag: {},
              nextNode: "end_chains"
            }
          }
        },
        {
          id: "s3_b3_inland",
          label: "Slip through the dry storm culvert and march inland toward Ashwood Reach.",
          resultText: "You drop into the stone culvert just as northern torches sweep the wharf above. Hours later, you climb out into the pine hills with sea salt dried on your cloak and the gray ruins of Ashwood Reach ahead.",
          reward: {},
          setFlag: {},
          nextNode: "s4_01"
        }
      ]
    },

    // ==========================================
    // ACT 4: SUNKEN ABBEY & ASHWOOD BORDER KEEP
    // ==========================================
    s4_01: {
      act: "Act IV · Ashwood Reach (1 / 4)",
      title: "Ashwood Crossroads",
      image: "assets/images/loc_ruins.webp",
      sound: "ruins",
      text: "Inland from the coast, autumn floods have turned Ashwood Reach into a maze of mist-choked causeways. At a stone milepost, fleeing villagers bring two urgent tales: down in the half-drowned ruins of the Sunken Abbey lies King Aldric's lost succession charter, sealed before his fever took him; up on the ridge, thirty weary watchmen at Ashwood Border Keep are holding off starving deserters alone. You cannot reach both before nightfall, {name}.",
      extraText: [
        {
          when: { flag: "kael_alive" },
          text: "Beside the old watermill, a familiar gray cloak steps from the reeds—Scout Kael, pale but steady on his feet, waving you over with an iron vault key in his hand."
        },
        {
          when: { flag: "harbor_intel" },
          text: "With Saltport's mercenary manifests fresh in your memory, you know an old royal charter forbidding foreign sellswords could break Lord Vane's claim in a single stroke."
        },
        {
          when: { flag: "wounded_road" },
          text: "The damp valley air bites into your old ambush scar, reminding you how costly every extra mile through Valen has become."
        }
      ],
      choices: [
        {
          id: "s4_01_kael",
          label: "Meet Scout Kael at the watermill and take his secret dry passage into the Sunken Abbey.",
          requires: { flag: "kael_alive" },
          resultText: "Kael clasps your forearm tightly, swearing a life debt never rusts. He presses an old scriptorium latch key into your palm and leads you along a hidden stone dike straight to the Sunken Abbey's dry air-shaft.",
          reward: {},
          setFlag: { abbey_shortcut: true },
          nextNode: "s4_02a"
        },
        {
          id: "s4_01_abbey",
          label: "Take the low marsh causeway straight to the flooded walls of the Sunken Abbey.",
          resultText: "You leave the ridge fires behind and descend into the pale mist where broken bell-towers rise like drowned ribs from the black river.",
          reward: {},
          setFlag: {},
          nextNode: "s4_02a"
        },
        {
          id: "s4_01_keep",
          label: "Spur up the muddy ridge to relieve the besieged garrison at Ashwood Border Keep.",
          resultText: "Relics mean nothing if the border hamlets burn before winter. You climb the stony switchback toward the smoking watchtower where steel already rings against timber.",
          reward: {},
          setFlag: {},
          nextNode: "s4_02b"
        }
      ]
    },

    s4_02a: {
      act: "Act IV · Sunken Abbey (2 / 4)",
      title: "The Flooded Cloister",
      image: "assets/images/loc_ruins.webp",
      sound: "ruins",
      text: "Black river water laps halfway up the carved stone columns of the abbey cloister, carrying floating hymn pages and broken rafters toward the sunken archive below. Moss coats every fallen arch, and the freezing current tugs hard wherever the floorboards have collapsed.",
      extraText: [
        {
          when: { flag: "abbey_shortcut" },
          text: "High along the east gable, Kael's narrow brick ventilation flue runs completely dry above the flooded gallery."
        },
        {
          when: { flag: "seeker" },
          text: "Etched faintly near the broken archway is a familiar double-stroke mark—your lost sibling sheltered in these ruins long before the floodwaters rose."
        }
      ],
      choices: [
        {
          id: "s4_02a_shortcut",
          label: "Crawl through Kael's dry brick air-flue directly above the flooded cloister.",
          requires: { flag: "abbey_shortcut" },
          resultText: "Staying dry and unseen above the rushing black water, you drop softly onto the unbroken stairs leading straight into the inner abbey vaults.",
          reward: {},
          setFlag: {},
          nextNode: "s4_03a"
        },
        {
          id: "s4_02a_agi",
          label: "Leap across the mossy stone arches high above the icy current.",
          check: {
            stat: "agi",
            threshold: 6,
            bonusItem: "hunter_cloak",
            success: {
              text: "Your boots grip wet limestone with hawk-like balance, carrying you cleanly from pillar to pillar until you land dry-shod on the inner vault threshold.",
              reward: { stats: { agi: 1 } },
              setFlag: {},
              nextNode: "s4_03a"
            },
            fail: {
              text: "A slick keystone shifts beneath your heel, dumping you chest-deep into the freezing river before you haul yourself up onto the vault steps, numb and shivering.",
              reward: { stats: { agi: -1 } },
              setFlag: {},
              nextNode: "s4_03a"
            }
          }
        },
        {
          id: "s4_02a_wade",
          label: "Test each submerged flagstone with a broken staff and wade slowly to the vault stairs.",
          resultText: "The cold numbs your ankles, yet steady patience keeps you upright across the broken floor until you reach the ironbound archway of the inner vaults.",
          reward: {},
          setFlag: {},
          nextNode: "s4_03a"
        }
      ]
    },

    s4_03a: {
      act: "Act IV · Sunken Abbey (3 / 4)",
      title: "The Sunken Vaults",
      image: "assets/images/loc_ruins.webp",
      sound: "ruins",
      text: "Rows of water-swollen oak chests line the vaulted scriptorium beneath flickering storm light. Most scrolls have dissolved into pale pulp, yet one sealed lead reliquary still rests inside the stone wall niches—holding King Aldric's final succession charter, written days before his death to bar any lord who hired foreign sellswords from wearing Valen's crown.",
      extraText: [
        {
          when: { flag: "seeker" },
          text: "Your fingers brush another angled double-stroke scratched beneath the third wall niche—the exact sign your sibling used to hide precious books in childhood."
        },
        {
          when: { flag: "abbey_shortcut" },
          text: "Kael's iron latch key matches the rusted keyhole on the dry inner lectern beside the reliquary wall."
        }
      ],
      choices: [
        {
          id: "s4_03a_seeker",
          label: "Follow your sibling's double-stroke mark to the hidden lead box and claim Aldric's Charter.",
          requires: { flag: "seeker" },
          resultText: "Behind the loose stone marked by your sibling's hand lies a dry wax-wrapped tube stamped with King Aldric's golden stag. Alongside the royal charter rests a folded slip in your sibling's script: 'Trust neither iron nor ash—meet me when Ironhold stands free.'",
          reward: { stats: { int: 1 }, items: ["abbey_charter"] },
          setFlag: { charter_found: true },
          nextNode: "s4_04"
        },
        {
          id: "s4_03a_shortcut",
          label: "Unlock the dry inner scriptorium with Kael's key and secure Aldric's Last Charter.",
          requires: { flag: "abbey_shortcut" },
          resultText: "Kael's iron key turns with a crisp click, swinging open a cedar compartment untouched by the river. Inside sits King Aldric's Last Charter, its golden wax seal intact and sharp enough to shake Ironhold's Council.",
          reward: { items: ["abbey_charter"] },
          setFlag: { charter_found: true },
          nextNode: "s4_04"
        },
        {
          id: "s4_03a_int",
          label: "Cross-check the flooded Latin index plaques to pinpoint the sealed royal reliquary.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Tracing the abbot's numbering system across three crumbling bays, you pry open the exact lead tube before the tide rises further and pull out King Aldric's Last Charter intact.",
              reward: { items: ["abbey_charter"] },
              setFlag: { charter_found: true },
              nextNode: "s4_04"
            },
            fail: {
              text: "Rusted iron splinters slice across your palm as you wrench open two empty chests, and rising water forces you back up the stairs before you can find the right niche.",
              reward: { stats: { agi: -1 } },
              setFlag: {},
              nextNode: "s4_04"
            }
          }
        },
        {
          id: "s4_03a_safe",
          label: "Leave the flooded niches undisturbed, gather dry lint and a road chart, and climb back up.",
          resultText: "You refuse to risk drowning for dead kings' parchment, pocketing a dry upland map before ascending to the abbey's upper cloister.",
          reward: {},
          setFlag: {},
          nextNode: "s4_04"
        }
      ]
    },

    s4_02b: {
      act: "Act IV · Ashwood Keep (2 / 4)",
      title: "The Siege of Ashwood Keep",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "Ashwood Border Keep is scarcely more than a scarred granite watchtower and a timber stockade, yet fifty border families huddle behind its bars. Outside the gate, a mob of gaunt deserters waves hatchets and torches, screaming for the keep's winter grain. The gray-haired watch captain leans on a chipped halberd and eyes you grimly: 'If that gate breaks, every hamlet in the Reach freezes before midwinter.'",
      extraText: [
        {
          when: { flag: "soldiers_loyal" },
          text: "Two northern stragglers among the deserters recognize {name} from Vane's ridge camp and lower their spears in uneasy hesitation."
        },
        {
          when: { flag: "people_support" },
          text: "Inside the stockade, border farmers whisper your name as the one who saved the grain wagons along the sunken lane."
        }
      ],
      choices: [
        {
          id: "s4_02b_seal",
          label: "Raise your Family Seal above the gate and invoke ancient border law to command the field.",
          requires: { item: "family_seal" },
          resultText: "Silver catches the torchlight as you speak the old border charter aloud. Shamed by an unbroken noble crest—and promised winter shelter if they drop their torches—half the deserters kneel while the watch captain swears Ashwood Keep to {name}.",
          reward: { stats: { cha: 1 } },
          setFlag: { border_oath: true },
          nextNode: "s4_03b"
        },
        {
          id: "s4_02b_combat",
          label: "Step outside the stockade and challenge the deserter chief to single combat in the mud.",
          combat: {
            stat: "str",
            threshold: 6,
            bonusItem: "master_dagger",
            success: {
              text: "You slip inside his wild axe swing and slam the flat of your blade across his helm, dropping him flat in the sleet. Stripped of their leader, the deserters scatter into the dark while Ashwood's garrison cheers your name.",
              reward: {},
              setFlag: { border_oath: true },
              nextNode: "s4_03b"
            },
            fail: {
              text: "His axe haft catches your ribs hard before the watchmen pour out of the gate to drive the raiders back. The keep survives the night, though you limp inside bruised and winded.",
              reward: { stats: { str: -1 } },
              setFlag: {},
              nextNode: "s4_03b"
            }
          }
        },
        {
          id: "s4_02b_cha",
          label: "Broker a shared winter pact—hot soup and shelter for every deserter who helps mend the wall.",
          check: {
            stat: "cha",
            threshold: 6,
            success: {
              text: "You speak to hungry men like soldiers, not wolves. By midnight, former raiders are hauling timber alongside border farmers, and both village and keep swear their oath to {name}.",
              reward: {},
              setFlag: { border_oath: true, people_support: true },
              nextNode: "s4_03b"
            },
            fail: {
              text: "A stone thrown from the dark shatters your parley, forcing the garrison to hold the timber gate with boiling water and spears until the raiders finally tire and withdraw.",
              reward: {},
              setFlag: {},
              nextNode: "s4_03b"
            }
          }
        },
        {
          id: "s4_02b_safe",
          label: "Take a quiet post on the parapet and help the watchmen hold the timber wall till dawn.",
          resultText: "You spend the freezing night knocking scaling poles back into the mud alongside silent watchmen. By sunrise the deserters drift away toward the hills, leaving the keep bruised but standing.",
          reward: {},
          setFlag: {},
          nextNode: "s4_03b"
        }
      ]
    },

    s4_03b: {
      act: "Act IV · Ashwood Keep (3 / 4)",
      title: "The Watchtower Oath",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "Dawn breaks pale and quiet over Ashwood Keep. Smoke curls from bread ovens while the watch captain bandages his knuckles beside the courtyard well. Looking at the hollow-eyed children clutching wooden bowls, he turns to you: 'Lords fight over Ironhold every generation, {name}, and forget who keeps the wolves off the frontier. Before you ride on, help us leave this wall stronger than you found it.'",
      extraText: [
        {
          when: { flag: "border_oath" },
          text: "The entire garrison already looks to you as their true warden—every watchman salutes as you cross the muddy yard."
        },
        {
          when: { flag: "wounded_road" },
          text: "An elderly village healer wraps fresh comfrey linen around your old road scar while the men finish tightening the gate chains."
        }
      ],
      choices: [
        {
          id: "s4_03b_a",
          label: "Drill the young watchmen in shield locks and pike bracing along the inner yard.",
          check: {
            stat: "str",
            threshold: 6,
            success: {
              text: "Hour by hour, raw border boys learn how to hold a tight shield wall against heavier steel. Your own shoulders sharpen under the iron routine before you take the abbey road south.",
              reward: { stats: { str: 1 } },
              setFlag: {},
              nextNode: "s4_04"
            },
            fail: {
              text: "The sleet turns the yard into slippery clay, cutting the drill short before the recruits can master the lock. Still, they thank you warmly as you saddle up.",
              reward: {},
              setFlag: {},
              nextNode: "s4_04"
            }
          }
        },
        {
          id: "s4_03b_b",
          label: "Rework the keep's grain tallies and watch rotations so the stores last until spring thaw.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Eliminating spoiled barrels and double-counted patrols, you stretch Ashwood's winter stores by six full weeks—earning quiet awe from the watch captain as you depart.",
              reward: { stats: { int: 1 } },
              setFlag: {},
              nextNode: "s4_04"
            },
            fail: {
              text: "The damp ledgers are missing half a season's pages, leaving you with rough estimates rather than certainty before you take the road down to the abbey.",
              reward: {},
              setFlag: {},
              nextNode: "s4_04"
            }
          }
        },
        {
          id: "s4_03b_c",
          label: "Share a quiet loaf by the courtyard fire and ride south toward the old abbey sanctuary.",
          resultText: "You break warm rye bread with the watchmen in silence, saving your strength before taking the misty road down to the abbey's dry cloister.",
          reward: {},
          setFlag: {},
          nextNode: "s4_04"
        }
      ]
    },

    s4_04: {
      act: "Act IV · Ashwood Reach (4 / 4)",
      title: "The Abbot's Crucible",
      image: "assets/images/loc_ruins.webp",
      sound: "ruins",
      text: "Beneath the last unbroken roof of the Sunken Abbey's upper chapel, a blind, silver-haired Abbot tends a small peat fire. He pours two clay cups of bitter thyme tea and slides one across the flagstones toward you. 'Ironhold's bells are already ringing for war, {name},' he murmurs softly. 'Whoever sits on that iron chair will bury half a generation to reach it. Ask yourself before you cross Black Pass: must that crown truly be yours?'",
      extraText: [
        {
          when: { flag: "charter_found" },
          text: "King Aldric's Last Charter rests heavy inside your coat—a parchment capable of unseating warlords if you carry it through Black Pass."
        },
        {
          when: { flag: "border_oath" },
          text: "Behind you on the ridge, Ashwood Border Keep already flies your watch-lantern; the border hamlets would gladly name you their permanent warden today."
        },
        {
          when: { flag: "kael_alive" },
          text: "Kael waits quietly by the chapel arch, ready to ride ahead toward Ironhold the moment you give the word."
        }
      ],
      choices: [
        {
          id: "s4_04_march",
          label: "Set down the clay cup, tighten your cloak, and march up toward Black Pass.",
          resultText: "You bow respectfully to the blind Abbot and step back into the cold mist. Peace bought by hiding while tyrants burn Valen is no peace at all—the frozen ridge of Black Pass still awaits {name}.",
          reward: {},
          setFlag: {},
          nextNode: "s5_01"
        },
        {
          id: "s4_04_vow",
          label: "[Lay Down Arms] Place your steel beside the peat hearth and take the Abbot's Silent Vow.",
          resultText: "Iron clatters softly onto the worn hearthstone as you unbuckle your sword belt for the last time. The Abbot nods without surprise and hands you a wool robe—while distant war horns fade behind the valley mist.",
          reward: {},
          setFlag: {},
          nextNode: "end_vow"
        },
        {
          id: "s4_04_warden",
          label: "[Claim the Reach] Leave Ironhold's throne to the lords and return as Warden of Ashwood Keep.",
          requires: { flag: "border_oath" },
          resultText: "You rise from the hearth and turn your boots back toward the smoking ridge tower. Let Lord Vane and Black Crow bleed over empty stone—the living families of Ashwood Reach need a shield, not another king.",
          reward: {},
          setFlag: {},
          nextNode: "end_warden"
        }
      ]
    },

    // ==========================================
    // ACT 5: BLACK PASS & THE GILDED COMPANY
    // ==========================================
    s5_01: {
      act: "Act V · Black Pass (1 / 5)",
      title: "The Frozen Causeway",
      image: "assets/images/loc_pass.webp",
      sound: "pass",
      text: "High above the timberline, biting snow buries Black Pass—the lone stone bridge linking the borderlands to Ironhold's valley. Ahead, yellow-and-black banners snap over a spiked barricade manned by the Gilded Company, foreign sellswords collecting blood-tolls from every traveler. Halfway up the slick causeway, a refugee family's handcart has overturned in a snowdrift while their children shiver behind an abandoned mule.",
      extraText: [
        {
          when: { flag: "border_oath" },
          text: "Your riders from Ashwood Keep trail half a day behind along the lower slope, watching for your torch signal once the bridge opens."
        },
        {
          when: { flag: "charter_found" },
          text: "With King Aldric's Last Charter tucked against your chest, every foreign pikeman on this bridge represents living proof of Lord Vane's illegal bargain."
        },
        {
          when: { flag: "kael_alive" },
          text: "Scout Kael points silently toward a frost-white goat ledge curving high above the tollhouse roof before slipping ahead to watch the far bank."
        }
      ],
      choices: [
        {
          id: "s5_01_a",
          label: "Give the freezing refugees half your rations and haul their broken cart back onto the road.",
          resultText: "You strain against the frozen axle until your shoulders ache and press dried meat and wool wraps into trembling hands. Exhausted by the cold, you climb toward the toll barricade while the families call blessings upon {name}.",
          reward: { stats: { str: -1 } },
          setFlag: { people_support: true },
          nextNode: "s5_02"
        },
        {
          id: "s5_01_b",
          label: "Climb the wind-scoured goat ledge above the bridge to scout the sellswords' blind spots.",
          check: {
            stat: "agi",
            threshold: 6,
            bonusItem: "hunter_cloak",
            success: {
              text: "Flat against wind-blasted granite, you trace an unguarded stone overhang dropping straight behind the bridge's northern arch. Descending unnoticed before the picket rotates, you hold the high ground over Black Pass.",
              reward: {},
              setFlag: { pass_flanked: true },
              nextNode: "s5_02"
            },
            fail: {
              text: "Black ice shears loose beneath your heel, scraping your knees raw against the shale before you catch a pine root. Shivering and stiff, you drop back onto the main causeway empty-handed.",
              reward: { stats: { agi: -1 } },
              setFlag: {},
              nextNode: "s5_02"
            }
          }
        },
        {
          id: "s5_01_c",
          label: "Keep your cloak wrapped tight and march directly toward the sellswords' toll brazier.",
          resultText: "You waste neither warmth nor breath on the blizzard, striding up the icy flagstones straight toward the armored pikes guarding the bridgehead.",
          reward: {},
          setFlag: {},
          nextNode: "s5_02"
        }
      ]
    },

    s5_02: {
      act: "Act V · Black Pass (2 / 5)",
      title: "Parley with the Gilded Captain",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "Inside the lee of the stone tollhouse, Captain Varro of the Gilded Company warms ringed fingers over a charcoal brazier. Three hundred veteran foreign lancers camp behind his barricade—men hired by northern coin, yet loyal only to gold. Varro looks you up and down with amused dark eyes: 'Lord Vane's silver wagons are three weeks overdue, traveler. Give me a reason to lift the chains for {name} instead of stripping your boots.'",
      extraText: [
        {
          when: { flag: "harbor_intel" },
          text: "Thanks to the shipping ledgers you uncovered in Saltport, you know down to the last silver bar that Lord Vane's northern treasury is broke."
        },
        {
          when: { flag: "treason_proof" },
          text: "Vane's sealed treason contract sits inside your coat—proof that the lord who hired Varro will be hanging from Ironhold's battlements before thaw."
        },
        {
          when: { flag: "pass_flanked" },
          text: "Having already mapped the unguarded stone ledge above his pickets, you meet Varro's gaze knowing his barricade is far less sealed than he boasts."
        }
      ],
      choices: [
        {
          id: "s5_02_gold",
          label: "Drop your heavy gold pouch into Varro's palm to buy safe passage and the Gilded Company's favor.",
          requires: { item: "gold_pouch" },
          consumeItem: "gold_pouch",
          resultText: "Varro catches the weighty purse in midair and grins like a wolf. He tosses you an embossed brass Gilded Company Token and orders his lancers to stand down for {name}: 'Hard coin speaks louder than northern vows.'",
          reward: { items: ["gilded_token"] },
          setFlag: { mercs_bought: true },
          nextNode: "s5_03"
        },
        {
          id: "s5_02_intel",
          label: "Recite Saltport's unpaid debt tallies and prove Vane has no silver left to pay his blades.",
          requires: { flag: "harbor_intel" },
          resultText: "Varro's smile vanishes the instant you name his own galley masters and the exact chest counts left empty at Saltport. Impressed by a mind sharper than Vane's stewards, he presses a Gilded Company Token into your hand and vows his blades will wait for your signal.",
          reward: { items: ["gilded_token"] },
          setFlag: { mercs_bought: true },
          nextNode: "s5_03"
        },
        {
          id: "s5_02_proof",
          label: "Flash Vane's black-wax treason contract and warn Varro not to bleed for a doomed lord.",
          requires: { flag: "treason_proof" },
          resultText: "One glance at the black wax seal tells Varro his employer is a dead man walking. Preferring living gold to a traitor's gallows, the mercenary captain hands {name} his brass Gilded Company Token and unbars the toll chain.",
          reward: { items: ["gilded_token"] },
          setFlag: { mercs_bought: true },
          nextNode: "s5_03"
        },
        {
          id: "s5_02_cha",
          label: "Offer Varro a clean post-siege charter and double salvage rights if his lancers hold fire.",
          check: {
            stat: "cha",
            threshold: 6,
            success: {
              text: "You speak the blunt tongue of soldiers and ledgers rather than noble flatteries. Varro laughs, claps your shoulder, and presses a Gilded Company Token into your palm as an earnest of truce.",
              reward: { items: ["gilded_token"] },
              setFlag: { mercs_bought: true },
              nextNode: "s5_03"
            },
            fail: {
              text: "Varro waves your promises away with a gloved hand: 'I already have a saddlebag full of parchment vows from Lord Vane.' He lets you cross the bridge on sufferance, but offers neither token nor aid.",
              reward: {},
              setFlag: {},
              nextNode: "s5_03"
            }
          }
        },
        {
          id: "s5_02_duel",
          label: "Step into the snow ring and best Varro's scarred southern champion to earn the company's mark.",
          combat: {
            stat: "str",
            threshold: 6,
            bonusItem: "master_dagger",
            success: {
              text: "You parry the champion's curved saber on the third lunge and hook his ankle cleanly into the slush. Roaring with delight, Varro tosses {name} a brass Gilded Company Token and waves his pikemen aside.",
              reward: { items: ["gilded_token"] },
              setFlag: { mercs_bought: true },
              nextNode: "s5_03"
            },
            fail: {
              text: "The southern duelist's heavy pommel cracks against your collarbone, dropping you to one knee in the snow. Varro lets you pass for the entertainment, though your bruised shoulder throbs in the wind.",
              reward: { stats: { str: -1 } },
              setFlag: {},
              nextNode: "s5_03"
            }
          }
        },
        {
          id: "s5_02_cold",
          label: "Refuse to bargain with foreign blades and push past the tollhouse under cold stares.",
          resultText: "You keep your purse shut and your hand on your pommel while Varro's mercenaries scoff behind the barricade. They let you onto the wind-whipped span, though no sellsword raises a finger to guard your back.",
          reward: {},
          setFlag: {},
          nextNode: "s5_03"
        }
      ]
    },

    s5_03: {
      act: "Act V · Black Pass (3 / 5)",
      title: "Blood on the Bridge",
      image: "assets/images/loc_pass.webp",
      sound: "pass",
      text: "Halfway across Black Pass Bridge, the gale dies just long enough for steel to whisper out of scabbards. Out of the blowing snow behind the far stone arch step masked outriders—sent to make sure {name} never reaches Ironhold's Council alive. Torchlight flares off slick parapets as they lock shields across the narrow span.",
      extraText: [
        {
          when: { flag: "double_agent" },
          text: "Worse still, you spot both northern gray cloaks and Thornwood black hoods among the ambushers—crossing both lines has earned enemies on every ridge."
        },
        {
          when: { flag: "mercs_bought" },
          text: "Behind you on the tollhouse battlements, Captain Varro's crossbowmen raise their windlasses, watching for a flash of brass."
        },
        {
          when: { flag: "pass_flanked" },
          text: "Right beside the northern arch, the narrow stone overhang you mapped earlier juts cleanly behind the ambushers' shield line."
        }
      ],
      choices: [
        {
          id: "s5_03_token",
          label: "Raise the Gilded Company Token into the torchlight and summon Varro's crossbow volley.",
          requires: { item: "gilded_token" },
          resultText: "Brass glints sharply against the snow. A heartbeat later, twenty heavy mercenary quarrels whistle from the tollhouse wall, shattering the ambushers' shield line in seconds and leaving the bridge entirely yours.",
          reward: {},
          setFlag: { pass_mastered: true },
          nextNode: "s5_04"
        },
        {
          id: "s5_03_flank",
          label: "Vault onto the stone overhang you scouted and drop straight behind the ambushers' line.",
          requires: { flag: "pass_flanked" },
          resultText: "Before the masked fighters can pivot on the ice, you drop cleanly behind their rear rank and drive two men stumbling into the snowdrift. Caught between ledge and drop, the ambushers break and flee.",
          reward: {},
          setFlag: { pass_mastered: true },
          nextNode: "s5_04"
        },
        {
          id: "s5_03_str",
          label: "Charge straight into the narrow shield wedge and smash your way across the icy span.",
          combat: {
            stat: "str",
            threshold: 6,
            bonusItem: "master_dagger",
            success: {
              text: "You slam shoulder-first into the center shield, sending steel ringing across the frost-slick stone until the ambushers lose their footing and scatter into the blizzard.",
              reward: {},
              setFlag: { pass_mastered: true },
              nextNode: "s5_04"
            },
            fail: {
              text: "A jagged pike point rakes across your forearm before you hack free of the crush and reach the far bank, bleeding into the snow.",
              reward: { stats: { str: -1 } },
              setFlag: { gate_scarred: true },
              nextNode: "s5_04"
            }
          }
        },
        {
          id: "s5_03_int",
          label: "Overturn the bridge's pitch braziers to wall off the arch with roaring flame.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Burning oil races down the melted snow ruts, splitting the ambushers in half and blinding their archers long enough for you to clear the span untouched.",
              reward: {},
              setFlag: { pass_mastered: true },
              nextNode: "s5_04"
            },
            fail: {
              text: "Wind-whipped sleet smothers half the spilled oil before it can catch, forcing a chaotic scramble across the dark arch while arrows splinter the stone behind you.",
              reward: {},
              setFlag: {},
              nextNode: "s5_04"
            }
          }
        },
        {
          id: "s5_03_run",
          label: "Keep low along the frozen parapet and fight a grim retreat to the far end of the span.",
          resultText: "You trade sparks for footsteps and refuse to be cornered, slipping off the far end of Black Pass Bridge into the pine shadows while the ambushers curse in the snow.",
          reward: {},
          setFlag: {},
          nextNode: "s5_04"
        }
      ]
    },

    s5_04: {
      act: "Act V · Black Pass (4 / 5)",
      title: "The Sellsword's Offer",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      text: "Beyond the far arch of Black Pass, the wind drops and dawn paints the mountain snow pale gold. Captain Varro rides up leading a spare warhorse draped in gilded cloth, eyeing the valley smoke curling from Ironhold far below. 'Look down there, {name},' he says quietly. 'A dead king's rock surrounded by starving wolves. Ride south with the Gilded Company instead—my second banner needs a captain who actually survives.'",
      extraText: [
        {
          when: { flag: "pass_mastered" },
          text: "After watching how cleanly you broke the bridge ambush, Varro's veterans salute you as an equal rather than a client."
        },
        {
          when: { flag: "mercs_bought" },
          text: "With Varro's brass token resting in your palm, his offer is no idle jest—half the company would ride south behind you before noon."
        },
        {
          when: { flag: "wanderer" },
          text: "The open southern road pulls hard at a free blade's heart: no crooked lords, no dying oaths, only warm ports and honest steel."
        }
      ],
      choices: [
        {
          id: "s5_04_merc",
          label: "[Ride South] Take the spare warhorse, raise Varro's gilded banner, and leave Valen behind.",
          requires: { item: "gilded_token" },
          resultText: "You swing cleanly into the gilded saddle and turn your back on Ironhold's smoking valley. Varro grins, raises his fist, and three hundred southern lances wheel south behind {name} toward warmer skies and richer wars.",
          reward: {},
          setFlag: {},
          nextNode: "end_mercenary"
        },
        {
          id: "s5_04_oath",
          label: "Decline the southern road, and bind Varro's lances to stay neutral until Ironhold's Council speaks.",
          requires: { flag: "mercs_bought" },
          resultText: "Varro sighs with mock regret, then clasps your wrist in a soldier's grip. 'Very well—my crossbows stay slung until you send word from Ironhold's valley. Try not to die before I collect my drink, {name}.'",
          reward: {},
          setFlag: {},
          nextNode: "s5_05"
        },
        {
          id: "s5_04_decline",
          label: "Shake your head, leave the sellswords at the mountain pass, and descend toward Ironhold.",
          resultText: "You step past the gilded warhorse and start down the winding granite road toward the valley smoke. Gold buys comfort, yet too many debts still wait for {name} beneath Ironhold's towers.",
          reward: {},
          setFlag: {},
          nextNode: "s5_05"
        }
      ]
    },

    s5_05: {
      act: "Act V · Black Pass (5 / 5)",
      title: "Descent into the Valley",
      image: "assets/images/loc_pass.webp",
      sound: "pass",
      text: "The mountain clouds tear open to reveal the vast stone bowl of Ironhold Valley. Below you, gray northern tents carpet the northern ridge while Black Crow's cooking fires smudge the southern woods. Between them looms Ironhold itself—its massive granite curtain wall flying a single pale truce pennant for forty-eight hours of Council parley. Every road you walked since the rainy crossroads converges right here, {name}.",
      extraText: [
        {
          when: { flag: "mercs_bought" },
          text: "High behind you on the ridge, the Gilded Company's banners hold still—Lord Vane has lost three hundred lances before the first horn even blows."
        },
        {
          when: { flag: "pass_mastered" },
          text: "Word of the broken bridge ambush travels down the valley faster than snowmelt; both camps already whisper your name along the picket lines."
        },
        {
          when: { flag: "kael_alive" },
          text: "Down by the valley milepost, Scout Kael raises a lantern twice—the Council's stewards are expecting you inside the truce hall."
        },
        {
          when: { flag: "charter_found" },
          text: "King Aldric's Last Charter lies sealed beneath your wool cloak, ready to turn a tense parley into a reckoning."
        },
        {
          when: { flag: "border_oath" },
          text: "Along the western treeline, Ashwood Keep's horn sounds once—quiet confirmation that your border riders have reached the valley."
        }
      ],
      choices: [
        {
          id: "s5_05_a",
          label: "Pause on the overlook to memorize both armies' siege trenches before entering Ironhold.",
          resultText: "You trace every ditch, watchfire, and weak culvert along the valley floor until the entire battlefield sits clear in your memory, then walk down toward Ironhold's truce pavilion.",
          reward: {},
          setFlag: {},
          nextNode: "s6_01"
        },
        {
          id: "s5_05_b",
          label: "Wipe the mountain frost from your blade and stride straight down to the truce banners.",
          resultText: "Steel gleams pale in the winter sun as you slide your weapon home and descend into the valley. Let Vane and Black Crow bring their armies—{name} walks through Ironhold's gate unbowed.",
          reward: {},
          setFlag: {},
          nextNode: "s6_01"
        }
      ]
    },

    // ==========================================
    // ACT 6: THE COUNCIL OF KNIVES (PARLEY & INTRIGUE)
    // ==========================================
    s6_01: {
      act: "Act VI · Ironhold Parley (1 / 5)",
      title: "The Truce Pavilion",
      image: "assets/images/loc_council.webp",
      sound: "castle",
      text: "Inside Ironhold's outer bailey, a canvas pavilion draped in white linen hosts the opening parley. Swords are stacked in iron racks at the doorway, yet hatred hangs thicker than chimney smoke between Lord Vane's northern officers, Black Crow's scarred lieutenants, and the seven velvet-robed Council elders. Wine stewards weave silently through the tense crowd before the evening banquet begins.",
      extraText: [
        {
          when: { flag: "faction_vane" },
          text: "Vane's captains nod stiffly as you pass, expecting you to hold their line once the Council doors close."
        },
        {
          when: { flag: "faction_crow" },
          text: "Black Crow's hooded scouts flank the hearth, watching every noble sleeve for concealed daggers."
        },
        {
          when: { flag: "double_agent" },
          text: "Having walked inside both camps between the ridge and Saltport, you catch half a dozen whispered glances nobody else in the pavilion understands."
        },
        {
          when: { flag: "harbor_intel" },
          text: "Knowing how dry Vane's northern coffers really are makes his iron-clad boasts ring hollow across the linen tables."
        },
        {
          when: { flag: "charter_found" },
          text: "Sealed beneath your tunic, King Aldric's Last Charter waits for the right hour before the seven stewards."
        },
        {
          when: { flag: "kael_alive" },
          text: "Near the kitchen archway, Scout Kael stands in clean gray wool, quietly scanning the faces of the serving staff."
        }
      ],
      choices: [
        {
          id: "s6_01_a",
          label: "Watch Vane's supply quartermasters and trace which envoys are passing folded notes.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Before the first bell rings, you spot a northern clerk slipping a silver coin to a nervous cellar servant—and confirm that Vane's officers are short on siege rations.",
              reward: {},
              setFlag: { harbor_intel: true },
              nextNode: "s6_02"
            },
            fail: {
              text: "Too many cloaks crowd the linen aisles, and the whispered clusters scatter the moment you drift within earshot.",
              reward: {},
              setFlag: {},
              nextNode: "s6_02"
            }
          }
        },
        {
          id: "s6_01_b",
          label: "Speak quietly with the exhausted truce honor guards and win their respect before dusk.",
          check: {
            stat: "cha",
            threshold: 6,
            success: {
              text: "You speak as a soldier who knows cold mud rather than courtly vanity. Before the banquet torches are lit, the veteran halberdiers guarding the inner hall quietly pledge to heed {name}'s word.",
              reward: {},
              setFlag: { soldiers_loyal: true },
              nextNode: "s6_02"
            },
            fail: {
              text: "The tight-lipped halberdiers keep their eyes fixed ahead and answer every remark with stiff military silence.",
              reward: {},
              setFlag: {},
              nextNode: "s6_02"
            }
          }
        },
        {
          id: "s6_01_c",
          label: "Keep your back to the granite pillar and study every face entering the banquet hall.",
          resultText: "You say nothing and touch none of the spiced wine, letting the arrogant lords talk themselves hoarse as twilight settles over Ironhold.",
          reward: {},
          setFlag: {},
          nextNode: "s6_02"
        }
      ]
    },

    s6_02: {
      act: "Act VI · Ironhold Parley (2 / 5)",
      title: "The Poisoned Goblet",
      image: "assets/images/loc_tavern.webp",
      sound: "tavern",
      text: "As night falls, the parley moves into the timber-beamed guest hall. At the head table, the Eldest Steward rises with trembling hands to raise a silver goblet of spiced red wine: 'To forty-eight hours without blood, and to the peace of Valen.' Just behind his shoulder, a pale cupbearer with ink-stained knuckles retreats toward the kitchen door a step too fast—leaving a faint curl of pale foam along the silver rim.",
      extraText: [
        {
          when: { flag: "kael_alive" },
          text: "From the kitchen archway, Kael catches your eye and slashes two fingers across his throat—he has recognized the cupbearer as an impostor."
        },
        {
          when: { flag: "double_agent" },
          text: "You have seen enough covert handoffs to recognize the stiff, hurried gait of a paid poisoner trying to clear the room before the toast lands."
        }
      ],
      choices: [
        {
          id: "s6_02_kael",
          label: "Act on Kael's warning—leap forward, strike the goblet away, and seize the false cupbearer.",
          requires: { flag: "kael_alive" },
          resultText: "Silver rings across the flagstones, spilling dark poisoned wine that hisses faintly where it touches the hearth coals. Kael bars the kitchen arch as you haul the pale assassin down—saving the Eldest Steward's life before the stunned room.",
          reward: {},
          setFlag: { steward_saved: true },
          nextNode: "s6_03"
        },
        {
          id: "s6_02_int",
          label: "Recognize the bitter-almond foam of winter nightshade and shout for the Steward to drop the cup.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Your sharp command freezes the Eldest Steward half an inch from the rim. When a stray hound recoils from the spilled wine and the cupbearer bolts for the shadows, the entire Council realizes {name} just foiled an assassination.",
              reward: {},
              setFlag: { steward_saved: true },
              nextNode: "s6_03"
            },
            fail: {
              text: "Your shout comes half a breath too late. The Eldest Steward swallows, clutches his throat, and collapses across the oak table while horrified lords overturn benches and scream treason.",
              reward: {},
              setFlag: { council_fractured: true },
              nextNode: "s6_03"
            }
          }
        },
        {
          id: "s6_02_agi",
          label: "Vault the banquet bench and kick the poisoned goblet clean out of the Steward's hand.",
          check: {
            stat: "agi",
            threshold: 6,
            bonusItem: "hunter_cloak",
            success: {
              text: "You clear the trestle table in one fluid bound and knock the silver chalice spinning into the fireplace, where the tainted wine flares sickly green. The Eldest Steward stares at {name} in shaken gratitude.",
              reward: {},
              setFlag: { steward_saved: true },
              nextNode: "s6_03"
            },
            fail: {
              text: "A startled lord's heavy chair clips your shin mid-stride, sending you sprawling across the rushes just as the Steward drinks and crashes choking to the floor.",
              reward: { stats: { agi: -1 } },
              setFlag: { council_fractured: true },
              nextNode: "s6_03"
            }
          }
        },
        {
          id: "s6_02_watch",
          label: "Hold your seat in silence and watch who moves first when the Steward drinks.",
          resultText: "The silver rim touches the old man's lips. Seconds later, the Eldest Steward drops the cup and collapses across the linen cloth in a violent spasm—shattering the Council into furious accusations before dawn.",
          reward: {},
          setFlag: { council_fractured: true },
          nextNode: "s6_03"
        }
      ]
    },

    s6_03: {
      act: "Act VI · Ironhold Parley (3 / 5)",
      title: "Midnight Audiences",
      image: "assets/images/loc_council.webp",
      sound: "castle",
      text: "Long after midnight, heavy boots echo down the locked stone corridors of Ironhold's guest wing. One hour apart, two hooded envoys tap softly at your oak door—first a silver-ringed knight speaking for Lord Vane, then a soot-stained courier carrying Black Crow's scorched feather. Neither trusts the morning Council; both offer {name} power in exchange for betraying the other when the truce expires.",
      extraText: [
        {
          when: { flag: "double_agent" },
          text: "Having already danced between both factions' secrets, you know every false code word needed to turn their paranoia into a cage."
        },
        {
          when: { flag: "steward_saved" },
          text: "With the Eldest Steward alive and indebted to you, both factions are desperate—terrified the morning Council will shut them out completely."
        },
        {
          when: { flag: "council_fractured" },
          text: "With the Eldest Steward dead by poison, both camps smell blood and expect the truce to break in steel before noon."
        }
      ],
      choices: [
        {
          id: "s6_03_agent",
          label: "Feed both envoys counterfeit breach hours and forged watchwords to lock both camps in a trap.",
          requires: { flag: "double_agent" },
          resultText: "With ice-cold precision, you sell Lord Vane's knight a false postern signal and hand Black Crow's courier a bogus northern march schedule. Both leave convinced {name} belongs to them—never guessing you have wired their armies to collide in the dark.",
          reward: {},
          setFlag: { web_spun: true },
          nextNode: "s6_04"
        },
        {
          id: "s6_03_cha",
          label: "Play both envoys with honeyed half-truths, turning Vane and Black Crow's distrust into your weapon.",
          check: {
            stat: "cha",
            threshold: 7,
            success: {
              text: "By dawn, both warlords hold contradicting promises written in quiet hints—each convinced the other will break truce first, leaving {name} holding every invisible string in the castle.",
              reward: {},
              setFlag: { double_agent: true, web_spun: true },
              nextNode: "s6_04"
            },
            fail: {
              text: "Black Crow's sharp-eared courier catches a slip in your northern phrasing and spits at your threshold before vanishing, leaving dark murmurs echoing down the hall.",
              reward: { stats: { cha: -1 } },
              setFlag: {},
              nextNode: "s6_04"
            }
          }
        },
        {
          id: "s6_03_int",
          label: "Compare both envoys' guard timetables to deduce Ironhold's unguarded inner gate cipher.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "Overlaying their two whispered patrol routes reveals a twenty-minute blind window at the inner barbican winch—an iron advantage should parley dissolve into siege.",
              reward: {},
              setFlag: { inner_advantage: true },
              nextNode: "s6_04"
            },
            fail: {
              text: "Both envoys speak only in riddles and refuse to name exact gate rosters, leaving you with nothing solid when the candle burns down.",
              reward: {},
              setFlag: {},
              nextNode: "s6_04"
            }
          }
        },
        {
          id: "s6_03_reject",
          label: "Turn both midnight envoys away at the threshold and face the dawn Council with clean hands.",
          resultText: "You slide the iron bolt home against both whispers and sit beside the cold hearth until pale morning light breaks across the Council hall.",
          reward: {},
          setFlag: {},
          nextNode: "s6_04"
        }
      ]
    },

    s6_04: {
      act: "Act VI · Ironhold Parley (4 / 5)",
      title: "The Council of Ironhold",
      image: "assets/images/loc_council.webp",
      sound: "castle",
      text: "Dawn fills the vaulted Council chamber beneath the empty iron dais of Valen. Lord Vane demands the fortress keys in the name of iron law; Black Crow demands the nobles' heads in the name of the starved. Amid shouting delegations and drawn glares, the chamber finally stills as the surviving elders turn toward you and ask, 'Before the truce bell tolls, what does {name} counsel?'",
      extraText: [
        {
          when: { flag: "steward_saved" },
          text: "At the center of the bench sits the Eldest Steward—pale from last night's poison plot, gripping his bronze staff and watching {name} with unshakable trust."
        },
        {
          when: { flag: "council_fractured" },
          text: "An empty black-draped chair marks where the Eldest Steward sat last night; the six remaining elders whisper in panicked disarray."
        },
        {
          when: { flag: "faction_vane" },
          text: "You stand beside Lord Vane's iron-clad delegation, feeling the cold dread his steel casts over the stone chamber."
        },
        {
          when: { flag: "faction_crow" },
          text: "You enter at Black Crow's flank in mud-stained boots, drawing bitter glares from every velvet-robed lord on the bench."
        },
        {
          when: { flag: "web_spun" },
          text: "Across the stone floor, Vane's knight and Black Crow's courier both cast furtive, poisoned glances at one another—the midnight snare you spun is already tightening."
        },
        {
          when: { flag: "harbor_intel" },
          text: "From the ledgers you uncovered in Saltport, you know Lord Vane's treasury is nearly empty—and his southern sellswords will not bleed for unpaid vows."
        },
        {
          when: { flag: "charter_found" },
          text: "King Aldric's Last Charter sits sealed inside your coat—the dead king's own law barring any lord who hires foreign blades from taking the throne."
        },
        {
          when: { flag: "kael_alive" },
          text: "From the chamber doorway, Scout Kael steps forward to swear before the bench that you saved his life on the trade road."
        },
        {
          when: { flag: "ambitious" },
          text: "Your eyes lift past the arguing elders to the empty iron dais behind them; you did not survive this road merely to kneel."
        },
        {
          when: { flag: "people_support" },
          text: "Outside the portcullis, the roar of border villagers calling for bread and justice vibrates through the narrow glass windows."
        },
        {
          when: { item: "secret_letter" },
          text: "Pressed against your ribs, the folded treason letter feels heavier than any broadsword in the hall."
        }
      ],
      choices: [
        {
          id: "s6_04_a",
          label: "Address the Council directly and appeal for a ruler who answers to Valen, not faction.",
          check: {
            stat: "cha",
            threshold: 6,
            success: {
              text: "Your voice rings clear off the vaulted stone, cutting through Vane's threats and Crow's fury alike. Two senior elders lean forward in quiet agreement, whispering that the fortress gates might yet open to a steady hand.",
              reward: { stats: { cha: 1 } },
              setFlag: { council_swayed: true },
              nextNode: "s6_05"
            },
            fail: {
              text: "Both factions shout down your plea before the elders can respond, reducing the chamber to clashing insults. The parley fractures with neither side willing to yield an inch.",
              reward: {},
              setFlag: {},
              nextNode: "s6_05"
            }
          }
        },
        {
          id: "s6_04_b",
          label: "Lay bare the siege flaws and prove neither army can take Ironhold without ruin.",
          check: {
            stat: "int",
            threshold: 6,
            success: {
              text: "With crisp numbers on winter stores, wall angles, and supply lines, you expose how a prolonged siege will leave only corpses to rule. Impressed by your cold clarity, the Council's bench quietly signals its backing.",
              reward: { stats: { int: 1 } },
              setFlag: { council_swayed: true },
              nextNode: "s6_05"
            },
            fail: {
              text: "The elders dismiss your grim ledger as fearmongering, insisting Ironhold's granite has weathered worse winters. The gavel falls as tempers ignite.",
              reward: {},
              setFlag: {},
              nextNode: "s6_05"
            }
          }
        },
        {
          id: "s6_04_steward",
          label: "Call upon the grateful Eldest Steward to silence both warlords and place the charter in your hands.",
          requires: { flag: "steward_saved" },
          resultText: "The Eldest Steward strikes his bronze staff thrice against the flagstones, silencing both armies at once. 'Last night {name} saved this Council from poison; today this Council names {name} its sworn arbiter.'",
          reward: {},
          setFlag: { council_swayed: true },
          nextNode: "s6_05"
        },
        {
          id: "s6_04_d",
          label: "Present your Family Seal to the bench and claim the ancient right of counsel.",
          requires: { item: "family_seal" },
          resultText: "You lay the heavy silver crest onto the Council oak, silencing both delegations at once. Recognizing an unbroken house of the realm, the bench formally records {name}'s voice in the citadel charter.",
          reward: { stats: { cha: 1 } },
          setFlag: { council_swayed: true },
          nextNode: "s6_05"
        },
        {
          id: "s6_04_charter",
          label: "Unroll King Aldric's Last Charter before the bench and invoke royal succession law.",
          requires: { item: "abbey_charter" },
          resultText: "Golden wax gleams under the chamber sconces as you read King Aldric's own decree barring any warlord backed by foreign sellswords from the iron seat. Lord Vane pales while the elders stamp {name}'s claim into the Council record.",
          reward: { stats: { int: 1 } },
          setFlag: { council_swayed: true },
          nextNode: "s6_05"
        },
        {
          id: "s6_04_ambitious",
          label: "Reject both rival banners and declare your own third standard before the Council bench.",
          requires: { flag: "ambitious" },
          resultText: "You step cleanly away from both factions into the center of the stone floor, declaring that Valen belongs neither to iron tyrants nor burning rebels—but to whoever has the nerve to rebuild it. Startled by {name}'s fierce composure, the elders lean forward as one.",
          reward: { stats: { cha: 1 } },
          setFlag: { council_swayed: true },
          nextNode: "s6_05"
        },
        {
          id: "s6_04_c",
          label: "Hold your tongue and watch which captain reaches for his hilt first.",
          resultText: "You stay silent beneath the vaulted arches while threats trade across the table until the gavel snaps. Parley collapses into cold stares, and everyone knows steel will decide the night.",
          reward: {},
          setFlag: {},
          nextNode: "s6_05"
        }
      ]
    },

    s6_05: {
      act: "Act VI · Ironhold Parley (5 / 5)",
      title: "The Night of Falling Banners",
      image: "assets/images/loc_castle.webp",
      sound: "castle",
      text: "Before the truce bell finishes tolling, treachery erupts in the lower cloister. Black smoke billows beneath the carved archway as rogue spearmen torch the tapestries and rush the narrow gallery—intent on slaughtering the unarmed elders and kitchen servants before the armies outside can even form ranks. An iron-bound gallery door stands half-open between the fleeing civilians and twenty leveling spears.",
      extraText: [
        {
          when: { flag: "steward_saved" },
          text: "Beside the hearth, the Eldest Steward tries to shepherd three frightened scribes toward the servants' stairwell while sparks rain down from the rafters."
        },
        {
          when: { flag: "council_fractured" },
          text: "Without the Eldest Steward to command the household guard, panic sweeps the hall and unarmed clerks stumble blind into the smoke."
        },
        {
          when: { flag: "kael_alive" },
          text: "Scout Kael kicks open the narrow rear postern stair and shouts over the flames that the outer siege camp is only fifty paces away."
        }
      ],
      choices: [
        {
          id: "s6_05_rally",
          label: "Grab a fallen shield, shepherd the surviving elders down the servants' stair, and break outside.",
          resultText: "You catch two spear thrusts on borrowed oak and drive the fleeing stewards down the smoke-choked spiral steps until freezing night air hits your face. Behind you, Ironhold's great portcullis crashes shut—the siege has begun.",
          reward: {},
          setFlag: {},
          nextNode: "s7_01"
        },
        {
          id: "s6_05_slip",
          label: "Vault through the shattered gallery lancet into the dry moat and sprint for the siege lines.",
          resultText: "Glass and embers shower your cloak as you drop cleanly into the frozen grass below the curtain wall. Looking back up at the burning windows, you grip your hilt and vanish into the valley watchfires.",
          reward: {},
          setFlag: {},
          nextNode: "s7_01"
        },
        {
          id: "s6_05_martyr",
          label: "[Last Stand: Ends Journey] Bar the iron gallery door from within and hold the spear wall alone so every hostage escapes.",
          resultText: "You shove the last weeping scribe through the postern stair, slam the heavy iron door behind them, and drop the oak crossbar on your own side. Alone in the burning gallery with drawn steel, {name} faces twenty advancing spears without taking a single step back.",
          reward: {},
          setFlag: {},
          nextNode: "end_martyr"
        }
      ]
    },

    // ==========================================
    // ACT 7: THE SIEGE OF IRONHOLD
    // ==========================================
    s7_01: {
      act: "Act VII · Siege of Ironhold (1 / 5)",
      title: "Eve of the Siege",
      image: "assets/images/loc_camp.webp",
      sound: "castle",
      text: "Parley ends in smoke and betrayal. By midnight, hundreds of watchfires ring the muddy slopes around Ironhold as freezing rain turns to sleet. Siege ladders lean against wet timber frames, and nervous men mutter prayers behind their shields. Every ally you earned, coin you kept, and road you mapped now weighs against the granite walls before sunrise.",
      extraText: [
        {
          when: { flag: "soldiers_loyal" },
          text: "Hardened northern veterans clap their gauntlets against their chests as you pass the fires, ready to follow your banner when the horns blow."
        },
        {
          when: { flag: "secret_path" },
          text: "The overgrown culvert you mapped in the Thornwood runs straight beneath Ironhold's eastern drain, unguarded in the sleet."
        },
        {
          when: { flag: "harbor_intel" },
          text: "Down by the southern tents, Vane's hired mercenaries grumble over the unpaid Saltport silver—exactly as the coastal ledgers warned."
        },
        {
          when: { flag: "mercs_bought" },
          text: "Because you won Captain Varro over at Black Pass, the Gilded Company's tents remain dark and silent—stripping Lord Vane of his fiercest reserve."
        },
        {
          when: { flag: "pass_mastered" },
          text: "Veterans mutter in hushed respect about the bridge ambush you broke at Black Pass; nobody doubts {name}'s nerve tonight."
        },
        {
          when: { flag: "web_spun" },
          text: "Thanks to the conflicting midnight watchwords you fed both envoys, Vane's vanguard and Black Crow's raiders are already marching blind toward each other in the sleet."
        },
        {
          when: { flag: "inner_advantage" },
          text: "From the envoys' overlapping schedules, you already know the exact twenty-minute blind window at Ironhold's inner barbican winch."
        },
        {
          when: { flag: "council_fractured" },
          text: "Inside the fortress walls, the Eldest Steward's death has left the garrison command bitter and leaderless."
        },
        {
          when: { flag: "wanderer" },
          text: "You owe no oath to crown or lord, and the cold wind before battle feels sharper and freer than any castle hall."
        }
      ],
      choices: [
        {
          id: "s7_01_kael",
          label: "Signal Scout Kael beneath the eastern ivy to unlock Ironhold's forgotten Council postern.",
          requires: { flag: "kael_alive" },
          resultText: "A hooded lantern blinks twice from the drainage arch. Kael draws back the oiled iron bolt from inside the curtain wall, handing {name} an unseen doorway straight into the outer ward.",
          reward: {},
          setFlag: { postern_open: true },
          nextNode: "s7_02"
        },
        {
          id: "s7_01_gold",
          label: "Spend your last heavy gold pouch to bribe the unpaid mercenary pickets guarding the western breach.",
          requires: { item: "gold_pouch" },
          consumeItem: "gold_pouch",
          resultText: "Your final purse of sovereigns buys what three winters of threats could not. The frozen mercenaries pocket the coin and pledge to drop their spears the instant {name} approaches the west wall.",
          reward: {},
          setFlag: { mercs_bought: true },
          nextNode: "s7_02"
        },
        {
          id: "s7_01_border",
          label: "Send your torch signal to Ashwood Keep's border riders to pin the fortress flanks at dawn.",
          requires: { flag: "border_oath" },
          resultText: "Three answering flares bloom along the western ridge. Knowing Ashwood's hardy horsemen will draw half the wall garrison away gives {name} a decisive opening at the outer ward.",
          reward: {},
          setFlag: { inner_advantage: true },
          nextNode: "s7_02"
        },
        {
          id: "s7_01_a",
          label: "Strap on heavy steel and drill the vanguard breach team through the sleet.",
          check: {
            stat: "str",
            threshold: 7,
            success: {
              text: "Under your relentless pace, the breach column locks shields like a moving iron wall. By the time the sleet eases, every warrior beside you is ready to break the gatehouse timber in one push.",
              reward: { stats: { str: 1 } },
              setFlag: {},
              nextNode: "s7_02"
            },
            fail: {
              text: "The freezing wind saps the recruits' endurance, and a splintered battering beam delays your preparations until near dawn. You enter the assault tired and short on momentum.",
              reward: {},
              setFlag: {},
              nextNode: "s7_02"
            }
          }
        },
        {
          id: "s7_01_b",
          label: "Scale the icy outer buttress in the dark to mark the gatehouse blind spots.",
          check: {
            stat: "agi",
            threshold: 7,
            bonusItem: "hunter_cloak",
            success: {
              text: "Clinging to frost-slick mortar with numb fingers, you reach the parapet shadow and spot the frayed winch ropes holding the eastern portcullis. You descend unseen with the key to the fortress in mind.",
              reward: { stats: { agi: 1 } },
              setFlag: { wall_scouted: true },
              nextNode: "s7_02"
            },
            fail: {
              text: "A sheet of ice snaps beneath your boot, sending loose gravel clattering down the wall and drawing a blind volley of arrows. You drop safely into the ditch, forced to abort the climb.",
              reward: {},
              setFlag: {},
              nextNode: "s7_02"
            }
          }
        },
        {
          id: "s7_01_c",
          label: "Whet your blade beside the dying embers and wait for the first horn.",
          resultText: "Steel hisses softly against the whetstone as sleet needles the watchfire. You save your strength in quiet stillness until the brass war horns finally split the freezing dark.",
          reward: {},
          setFlag: {},
          nextNode: "s7_02"
        }
      ]
    },

    s7_02: {
      act: "Act VII · Siege of Ironhold (2 / 5)",
      title: "The Outer Ward Breach",
      image: "assets/images/loc_castle.webp",
      sound: "castle",
      text: "War horns shatter the freezing dark. Flaming pitch pots arc over Ironhold's outer curtain wall as scaling ladders slam into wet stone and archers trade lethal volleys through the sleet. To reach the inner gatehouse intact, {name} must find a way through the outer ward before the narrow killing ground swallows both armies.",
      extraText: [
        {
          when: { flag: "postern_open" },
          text: "Beneath the eastern ivy curtain, Kael's unlocked Council postern stands ajar—a silent shadow lane straight behind the outer archers."
        },
        {
          when: { flag: "secret_path" },
          text: "The iron grate over the Thornwood drainage culvert lies half-submerged in freezing runoff, completely forgotten by the wall commanders."
        },
        {
          when: { flag: "mercs_bought" },
          text: "Along the western bastion, the Gilded Company's yellow-and-black lanterns dip twice—they are holding the breach open for you."
        },
        {
          when: { item: "smuggler_pass" },
          text: "Two panicked supply wagons carrying Saltport seals are still trying to haul crossbow bolts through the outer sally-port."
        }
      ],
      choices: [
        {
          id: "s7_02_postern",
          label: "Slip through Kael's unlocked Council postern and take the outer archer tower from behind.",
          requires: { flag: "postern_open" },
          resultText: "You ghost up the narrow spiral steps without losing a drop of blood, silencing the outer watch-bell and seizing high ground overlooking Ironhold's inner gatehouse.",
          reward: {},
          setFlag: { inner_advantage: true },
          nextNode: "s7_03"
        },
        {
          id: "s7_02_culvert",
          label: "Wade through the Thornwood culvert beneath the outer wall and emerge behind the barricades.",
          requires: { flag: "secret_path" },
          resultText: "Icy water bites at your knees as you emerge from the stone grate right behind the stunned outer ward garrison, clearing a clean approach to the inner gate.",
          reward: {},
          setFlag: { inner_advantage: true },
          nextNode: "s7_03"
        },
        {
          id: "s7_02_mercs",
          label: "Flash your Gilded Company signal and march through the western breach unopposed.",
          requires: { flag: "mercs_bought" },
          resultText: "Captain Varro's veterans ground their pikes and step aside in iron discipline as {name} strides past the outer battlements without a single arrow loosed at your cloak.",
          reward: {},
          setFlag: { inner_advantage: true },
          nextNode: "s7_03"
        },
        {
          id: "s7_02_pass",
          label: "Use your Saltport Wax Pass to ride inside the outer sally-port aboard an ammunition cart.",
          requires: { item: "smuggler_pass" },
          consumeItem: "smuggler_pass",
          resultText: "Choking smoke and frantic orders let your stamped harbor pass clear the outer gate guards without inspection. Moments later you drop behind the inner barricade with the entire gatehouse in sight.",
          reward: {},
          setFlag: { inner_advantage: true },
          nextNode: "s7_03"
        },
        {
          id: "s7_02_storm",
          label: "Climb the burning siege ladders straight into the outer breach steel-first.",
          combat: {
            stat: "str",
            threshold: 7,
            bonusItem: "master_dagger",
            success: {
              text: "Shrugging off splintered timber and sparks, you heave a defender off the parapet and carve a foothold wide enough to dominate the outer wall.",
              reward: {},
              setFlag: { inner_advantage: true },
              nextNode: "s7_03"
            },
            fail: {
              text: "A falling scaling beam clips your shoulder and sends you tumbling into the rubble before you drag yourself through the shattered outer arch bleeding and winded.",
              reward: { stats: { str: -1 } },
              setFlag: { gate_scarred: true },
              nextNode: "s7_03"
            }
          }
        },
        {
          id: "s7_02_safe",
          label: "Keep behind the heavy oak mantelets and advance steadily as the outer arch gives way.",
          resultText: "You stay low behind splintering shields while both factions pay the blood price for the outer ditch, stepping into the smoky outer ward intact as the inner gate looms ahead.",
          reward: {},
          setFlag: {},
          nextNode: "s7_03"
        }
      ]
    },

    s7_03: {
      act: "Act VII · Siege of Ironhold (3 / 5)",
      title: "Fire at the Gate",
      image: "assets/images/loc_castle.webp",
      sound: "castle",
      text: "Flaming arrows rain across the inner ward, illuminating the clash of northern pikemen, rebel axes, and Ironhold's stubborn garrison at the inner gatehouse. Smoke swallows the courtyard as both commanders scream for the decisive blow. One bold stroke right now will decide how {name} enters the inner bailey.",
      extraText: [
        {
          when: { flag: "council_swayed" },
          text: "A hooded runner slips through the smoke with word from the elders: the inner keep doors will unbar the moment you break the slaughter."
        },
        {
          when: { flag: "wall_scouted" },
          text: "From your midnight climb, you remember the exact timber beam and winch rope pinning the eastern portcullis."
        },
        {
          when: { flag: "inner_advantage" },
          text: "Thanks to the tactical opening you secured in the outer ward, the inner gatehouse command gallery stands wide open before you."
        }
      ],
      choices: [
        {
          id: "s7_03_adv",
          label: "Exploit your tactical advantage to seize the barbican winch room and break the gatehouse command.",
          requires: { flag: "inner_advantage" },
          resultText: "Striking straight from your superior footing into the unguarded winch chamber, you drop the iron pawl and throw the inner archway wide open—seizing control of the gatehouse in a single clean stroke.",
          reward: {},
          setFlag: { raid_succeeded: true },
          nextNode: "s7_04"
        },
        {
          id: "s7_03_a",
          label: "Lead a relentless storm right through the burning gatehouse.",
          combat: {
            stat: "str",
            threshold: 7,
            bonusItem: "master_dagger",
            success: {
              text: "You shatter the bar with a captured halberd and carve straight through the choking smoke at the head of the charge. Defenders yield the courtyard stone by stone as your war cry echoes off the keep.",
              reward: { stats: { str: 1 } },
              setFlag: { raid_succeeded: true },
              nextNode: "s7_04"
            },
            fail: {
              text: "Burning pitch rains from the murder holes and forces your column back behind shattered shields. You claw your way inside only after both sides bleed themselves raw.",
              reward: {},
              setFlag: { gate_scarred: true },
              nextNode: "s7_04"
            }
          }
        },
        {
          id: "s7_03_b",
          label: "Step between the clashing banners under a white standard and force a ceasefire.",
          check: {
            stat: "cha",
            threshold: 7,
            success: {
              text: "Standing unarmed amid falling sparks, you roar at captains and rebels alike to look at the burning keep they claim to save. One by one, exhausted soldiers lower their spears, opening the path to a bloodless reckoning.",
              reward: { stats: { cha: 1 } },
              setFlag: { truce_brokered: true },
              nextNode: "s7_04"
            },
            fail: {
              text: "An arrow splits the white cloth above your head, and hatred drowns out every plea for mercy. You draw steel to survive as the gate gives way in flames.",
              reward: {},
              setFlag: { gate_scarred: true },
              nextNode: "s7_04"
            }
          }
        },
        {
          id: "s7_03_c",
          label: "Vault the eastern parapet alone and sever the gatehouse winch from above.",
          combat: {
            stat: "agi",
            threshold: 7,
            bonusItem: "hunter_cloak",
            success: {
              text: "You sprint across the narrow battlements through flying embers, drop the lone winch guard, and slice the hemp cables cleanly. The inner gate crashes open in seconds, turning the entire battle in your favor.",
              reward: { stats: { agi: 1 } },
              setFlag: { raid_succeeded: true },
              nextNode: "s7_04"
            },
            fail: {
              text: "Two armored crossbowmen cut off the stair landing, forcing you into a desperate leap into a hay wagon below. By the time you limp into the courtyard, the gate has fallen in blood and ruin.",
              reward: {},
              setFlag: { gate_scarred: true },
              nextNode: "s7_04"
            }
          }
        },
        {
          id: "s7_03_d",
          label: "Guard your flanks in the smoke and endure until the melee breaks.",
          resultText: "You keep your shield high and your footing sure as sparks swirl through the shattered archway. When the inner gate finally splinters inward, you step into the smoking bailey still standing.",
          reward: {},
          setFlag: {},
          nextNode: "s7_04"
        }
      ]
    },

    s7_04: {
      act: "Act VII · Siege of Ironhold (4 / 5)",
      title: "The Burning Granaries",
      image: "assets/images/loc_castle.webp",
      sound: "castle",
      text: "Beyond the broken gatehouse, stray fire-arrows ignite the timber roof of Ironhold's winter granary—the last store of wheat keeping the city's families alive through snow. Trapped women and apprentices hammer against a jammed iron bar while smoke blackens the sky. Fifty paces ahead, Lord Vane's knights and Black Crow's survivors are already racing toward the great throne hall doors.",
      extraText: [],
      choices: [
        {
          id: "s7_04_save",
          label: "Stop the advance, wrench the burning bar free, and organize a bucket line to save the granary and civilians.",
          resultText: "Blistering iron sears your palms as you heave the jammed bolt clear and haul choking families out into the freezing sleet. Your muscles burn with exhaustion, yet dozens of living voices roar {name}'s name across the smoky ward.",
          reward: { stats: { str: -1 } },
          setFlag: { people_support: true, citadel_saved: true },
          nextNode: "s7_05"
        },
        {
          id: "s7_04_press",
          label: "Leave the granary to the fire and sprint ahead to cut off Vane and Black Crow before the throne doors.",
          resultText: "You harden your heart against the cries behind you and drive straight up the marble steps ahead of both warlords, seizing the inner archway before either banner can claim the high ground.",
          reward: {},
          setFlag: {},
          nextNode: "s7_05"
        }
      ]
    },

    s7_05: {
      act: "Act VII · Siege of Ironhold (5 / 5)",
      title: "The Inner Bailey Reckoning",
      image: "assets/images/loc_castle.webp",
      sound: "castle",
      text: "Before the splintered oak doors of Ironhold's Great Hall, Lord Vane and Black Crow finally stand ten paces apart across the ash-dusted flagstones—swords bared, cloaks torn, surrounded by exhausted remnants of both armies. Sparks drift off burning banners as both warlords glare at you, {name}: the final obstacle between them and the empty iron throne of Valen.",
      extraText: [
        {
          when: { flag: "truce_brokered" },
          text: "Because you forced a ceasefire at the gate, half the surviving soldiers keep their points lowered, waiting to see who dares spill the first drop of blood now."
        },
        {
          when: { flag: "raid_succeeded" },
          text: "After watching you break the gatehouse line, neither Lord Vane's knights nor Black Crow's raiders rush to cross your steel."
        },
        {
          when: { flag: "avenger" },
          text: "Looking into Lord Vane's cold gray eyes brings back the smoke of your fallen house—the oath that drove you onto the road stands ten paces away."
        }
      ],
      choices: [
        {
          id: "s7_05_avenger",
          label: "[Vengeance] Step directly in front of Lord Vane and demand blood justice for your fallen house.",
          requires: { flag: "avenger" },
          combat: {
            stat: "str",
            threshold: 7,
            bonusItem: "master_dagger",
            success: {
              text: "Steel rings like thunder across the quiet bailey. You batter Vane's longsword wide, shear the iron crest from his pauldron, and force the northern lord to one knee before his stunned knights—settling your house's debt at last.",
              reward: { stats: { str: 1 } },
              setFlag: { bane_of_vane: true },
              nextNode: "s8_01"
            },
            fail: {
              text: "Vane's heavy gauntlet catches your cheek and drives you back across the flagstones, yet you slash his banner cloak in half and roar your house's name until his captains recoil in uneasy dread.",
              reward: { stats: { str: -1 } },
              setFlag: { bane_of_vane: true },
              nextNode: "s8_01"
            }
          }
        },
        {
          id: "s7_05_web",
          label: "Read aloud the contradictory midnight signals you fed both envoys and shatter both warlords' authority.",
          requires: { flag: "web_spun" },
          resultText: "Gasps ripple through both bleeding ranks as Vane's captains and Black Crow's lieutenants realize they marched straight into each other's swords on your hidden cue. Paralyzed by mutual distrust, both commanders lose their grip on the bailey.",
          reward: {},
          setFlag: { bailey_pacified: true },
          nextNode: "s8_01"
        },
        {
          id: "s7_05_agent",
          label: "Call out both camps' secret watchwords to prove you walked behind every line they trusted.",
          requires: { flag: "double_agent" },
          resultText: "Every officer in the bailey freezes as you recite northern cipher keys and Thornwood rally whistles side by side. Neither faction dares strike blind while {name} knows every secret in their tents.",
          reward: {},
          setFlag: { bailey_pacified: true },
          nextNode: "s8_01"
        },
        {
          id: "s7_05_intel",
          label: "Cast Saltport's unpaid mercenary manifests at Vane's feet to peel his weary northern captains away.",
          requires: { flag: "harbor_intel" },
          resultText: "Parchment scatters across the soot-blackened stone. Seeing proof that Vane bled their winter pay dry for foreign sellswords, half the northern captains lower their halberds and step clear of their lord.",
          reward: {},
          setFlag: { bailey_pacified: true },
          nextNode: "s8_01"
        },
        {
          id: "s7_05_int",
          label: "Read the chokepoint beneath the Great Hall arch and pin both warlords' guards out of position.",
          check: {
            stat: "int",
            threshold: 7,
            success: {
              text: "With three crisp commands to the neutral citadel watch, you seal the narrow archway stairs so neither faction can outflank the other—forcing both lords into cold stalemate before the throne doors.",
              reward: { stats: { int: 1 } },
              setFlag: { bailey_pacified: true },
              nextNode: "s8_01"
            },
            fail: {
              text: "Shouts and smoke drown out your orders before the watch can form, leaving the bailey locked in snarling tension as the Great Hall doors groan open.",
              reward: {},
              setFlag: {},
              nextNode: "s8_01"
            }
          }
        },
        {
          id: "s7_05_push",
          label: "Shoulder past both rival warlords and push open the shattered doors of the Throne Hall.",
          resultText: "You leave Vane and Black Crow glaring across the ash and drive both palms against the cracked oak leaves, stepping first across the threshold where King Aldric once sat.",
          reward: {},
          setFlag: {},
          nextNode: "s8_01"
        }
      ]
    },

    // ==========================================
    // ACT 8: THE THRONE OF ASHES
    // ==========================================
    s8_01: {
      act: "Act VIII · The Throne of Ashes (1 / 3)",
      title: "The Shattered Threshold",
      image: "assets/images/loc_throne.webp",
      sound: "throne",
      text: "Ash drifts through high broken lancets like quiet winter snow, settling across the long stone floor of Ironhold's Throne Hall. At the far end rests the blackened iron seat of Valen—empty for three bitter winters. Slowly, the survivors of a fractured kingdom file in behind you, {name}: bloodied knights, soot-stained rebels, shivering citizens, and what remains of the Council. Everything you did since the rainy crossroads now stands beside you in this room.",
      extraText: [
        {
          when: { flag: "kael_alive" },
          text: "Scout Kael takes his stand beside the first granite pillar, hand steady on his hilt—the living proof that mercy on a muddy road can outlast armies."
        },
        {
          when: { flag: "steward_saved" },
          text: "The Eldest Steward walks unassisted to the foot of the dais, his silver chain catching the pale winter light."
        },
        {
          when: { flag: "council_fractured" },
          text: "Where seven elders once stood, only pale, divided survivors remain—haunted by the night poison broke the Council."
        },
        {
          when: { flag: "charter_found" },
          text: "King Aldric's golden-sealed charter rests warm against your heart—ancient law carried up from a drowned abbey."
        },
        {
          when: { flag: "citadel_saved" },
          text: "Through the cracked doors rises the quiet weeping and gratitude of families whose winter bread you pulled from the flames."
        },
        {
          when: { flag: "bane_of_vane" },
          text: "Lord Vane enters with a torn cloak and a grim red mark across his jaw, his invincible aura shattered before the realm."
        },
        {
          when: { flag: "bailey_pacified" },
          text: "Both factions' soldiers stand with lowered spears, outthought and outplayed before a single sword could touch the throne dais."
        },
        {
          when: { flag: "soldiers_loyal" },
          text: "Scarred northern veterans line the left nave, watching {name} with steadier loyalty than they ever gave their own lord."
        },
        {
          when: { flag: "people_support" },
          text: "Beyond the open threshold, border villagers and city folk press close to the stone steps, whispering your name like a prayer."
        },
        {
          when: { flag: "truce_brokered" },
          text: "Because you halted the slaughter at the gate, far more faces stand upright in this hall than lie beneath the snow outside."
        },
        {
          when: { flag: "convoy_burned" },
          text: "Yet the memory of scorched winter wheat in the Thornwood still clings like cold smoke to the rebel cloaks along the wall."
        },
        {
          when: { flag: "gate_scarred" },
          text: "Soot and dried crimson streak your armor from the brutal struggle outside, reminding every onlooker what this stone cost."
        }
      ],
      choices: [
        {
          id: "s8_01_law",
          label: "Turn toward the surviving elders and remind the hall that Valen is ruled by law, not fire.",
          resultText: "Your steady words echo off the high stone vaults, quieting the coughs and clinking mail until every eye rests on the iron dais.",
          reward: {},
          setFlag: {},
          nextNode: "s8_02"
        },
        {
          id: "s8_01_cost",
          label: "Look out across the wounded soldiers and common folk and speak plainly of the blood this war cost.",
          resultText: "Silence deepens across the nave as knights and rebels alike lower their eyes to the ash dusting their boots.",
          reward: {},
          setFlag: {},
          nextNode: "s8_02"
        },
        {
          id: "s8_01_silent",
          label: "Walk down the center aisle in unbroken silence until you stand before the dais steps.",
          resultText: "Only the crunch of ash beneath your boots fills the vaulted hall; when you finally turn back to face the realm, no one dares speak before {name}.",
          reward: {},
          setFlag: {},
          nextNode: "s8_02"
        }
      ]
    },

    s8_02: {
      act: "Act VIII · The Throne of Ashes (2 / 3)",
      title: "The Last Reckoning",
      image: "assets/images/loc_throne.webp",
      sound: "throne",
      text: "Before any crown can be claimed or refused, the realm demands a verdict on the men who tore Valen apart. Lord Vane's hand rests heavily on his pommel; Black Crow glares through soot-blackened hair, blade half-drawn; captive officers kneel between the columns waiting to learn what kind of age {name} intends to usher in.",
      extraText: [
        {
          when: { flag: "bane_of_vane" },
          text: "Lord Vane's bruised jaw tightens—after your clash in the bailey, he knows better than to mistake your restraint for weakness."
        },
        {
          when: { flag: "bailey_pacified" },
          text: "With both armies neutralized in the courtyard, neither warlord has enough loyal blades left to defy whatever judgment you pronounce."
        }
      ],
      choices: [
        {
          id: "s8_02_mercy",
          label: "Pronounce mercy and open trial: lower all blades and bind every faction under the Council's law.",
          resultText: "You command the chains unlocked from common prisoners and swear that revenge dies on these flagstones today. A breath of stunned relief sweeps the vaulted hall—perhaps Valen truly can heal without another purge.",
          reward: {},
          setFlag: { mercy_shown: true },
          nextNode: "s8_03"
        },
        {
          id: "s8_02_iron",
          label: "Pronounce an iron verdict: cast both rival banners into the brazier and break every faction to your will.",
          resultText: "Flames roar skyward as northern gray and rebel black curl to cinders in the bronze bowl. Cold dread freezes the hall—every lord, knight, and rebel realizes mercy will not rule Ironhold while {name} stands.",
          reward: {},
          setFlag: { iron_verdict: true },
          nextNode: "s8_03"
        },
        {
          id: "s8_02_exile",
          label: "Strip both warlords of their banners and banish them unarmed beyond the northern snows.",
          resultText: "Neither execution nor forgiveness—only cold exile beyond the passes. Both camps murmur uneasily, yet neither raises steel as the last decision before the throne draws near.",
          reward: {},
          setFlag: {},
          nextNode: "s8_03"
        }
      ]
    },

    s8_03: {
      act: "Act VIII · The Throne of Ashes (3 / 3)",
      title: "Judgment of Valen",
      image: "assets/images/loc_throne.webp",
      sound: "throne",
      text: "The iron dais waits three steps above you, {name}. Outside, winter dawn begins to break over the valley of Ironhold. Inside, the whole fate of Valen balances on the final proof, oath, or blade you lay before the hall.",
      extraText: [
        {
          when: { flag: "mercy_shown" },
          text: "Your pledge of mercy has quieted the trembling hall—even weary rivals look toward the dais hoping for a dawn without more graves."
        },
        {
          when: { flag: "iron_verdict" },
          text: "Smoke from the burned banners curls around the iron throne, casting long crimson shadows across every kneeling figure in the nave."
        }
      ],
      choices: [
        {
          id: "s8_03_web",
          label: "Unfold every secret pact you brokered in the dark and claim mastery over the broken board.",
          requires: { flag: "web_spun" },
          preferEnding: "end_usurper",
          resultText: "You speak quietly, naming every secret bribe, forged signal, and betrayed watchword that brought both armies to ruin at your feet. Silence falls like cold granite across Ironhold as the realm realizes {name} orchestrated the end from the shadows.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        },
        {
          id: "s8_03_proof",
          label: "Break Lord Vane's black wax and cast his treason contract before the throne hall.",
          requires: { flag: "treason_proof" },
          preferEnding: "end_shadow",
          resultText: "You step onto the ash-covered flagstones and hold the sealed mercenary ledger aloft for knights, rebels, and elders alike to read. Lord Vane's hand freezes on his hilt as a stunned hush falls across Ironhold.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        },
        {
          id: "s8_03_charter",
          label: "Hold King Aldric's Last Charter aloft before the throne and invoke royal law.",
          requires: { item: "abbey_charter" },
          preferEnding: "end_lord",
          resultText: "You break open the golden stag scroll so knights, elders, and rebels alike can see King Aldric's final seal. Even the coldest veterans bow their heads before the dead king's unbroken law.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        },
        {
          id: "s8_03_seal",
          label: "Raise your Family Seal before the dais and claim the ancient right to judge Valen.",
          requires: { item: "family_seal" },
          preferEnding: "end_lord",
          resultText: "Cold silver catches the ember light as you raise your house's seal above the ash. Even the proudest northern captains lower their points, forced to answer before blood that predates this war.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        },
        {
          id: "s8_03_people",
          label: "Invoke the oath of the border villages and demand a peace worthy of the living.",
          requires: { flag: "people_support" },
          preferEnding: "end_lord",
          resultText: "Your voice carries past the ruined gate to the border folk gathered beyond the outer ditch, answered by a deep roar that rattles the hall shutters. Neither banner can claim Valen while the people call for {name}.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        },
        {
          id: "s8_03_raid",
          label: "Plant your steel on the dais steps and claim the judgment of the siege's victor.",
          requires: { flag: "raid_succeeded" },
          preferEnding: "end_blade",
          resultText: "Iron rings sharply against stone as you step onto the dais unchallenged. After what you tore through in the burning gatehouse, not a single warrior in the hall dares test {name}'s edge again.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        },
        {
          id: "s8_03_a",
          label: "Ascend the stone steps and let the weight of your deeds decide Valen's fate.",
          resultText: "You walk alone to the foot of the empty iron throne, carrying nothing but the roads you survived, the oaths you kept, and the scars you paid for. Across the silent hall, the fate of Valen settles upon who {name} has become.",
          reward: {},
          setFlag: {},
          nextNode: "__evaluate__"
        }
      ]
    },

    // ==========================================
    // EARLY ALTERNATIVE ENDINGS (ACT III, IV, V & VI)
    // ==========================================
    end_exile: {
      ending: true,
      endingId: "end_exile",
      badge: "Beyond the Salt",
      title: "The Saltbound Exile",
      hint: "Secure passage at Saltport's midnight docks and leave Valen's war behind forever.",
      image: "assets/images/end_exile.webp",
      sound: "harbor",
      summaryReason: "Seeing only ruin ahead for Valen's banners, you took the midnight tide out of Saltport and chose survival over a crown of ash.",
      text: "By sunrise the granite cliffs of Valen sink beneath the gray horizon. Months later, in sunlit southern ports far from Ironhold's winter smoke, travelers whisper of a burning throne and lords who devoured one another for empty stone. On the quiet deck of a merchant vessel, {name} watches the open sea without regret—free of oaths, free of blood, and alive beneath a warmer sky."
    },

    end_chains: {
      ending: true,
      endingId: "end_chains",
      badge: "Iron & Stone",
      title: "Chains of Ironhold",
      hint: "Gamble on a high-risk raid in Saltport without the speed or steel to escape the snare.",
      image: "assets/images/end_chains.webp",
      sound: "ashes",
      summaryReason: "Caught during a desperate midnight gamble in Saltport, your journey ended behind the iron bars of Ironhold's dungeon.",
      text: "The iron door slams shut in the damp undercroft beneath Ironhold, drowning out the distant war horns above. Through a finger-wide grate, {name} watches winter sleet turn to drifting ash as armies clash for a throne you will never see. When the bells finally stop ringing, nobody comes down the stone stairs with a key—only the quiet weight of chains and the memory of one gamble too far."
    },

    end_vow: {
      ending: true,
      endingId: "end_vow",
      badge: "Ashes of Peace",
      title: "The Silent Vow",
      hint: "Lay down your sword at the Abbot's hearth in Ashwood Reach and turn away from the war.",
      image: "assets/images/loc_ruins.webp",
      sound: "ruins",
      summaryReason: "Refusing to feed another generation to Ironhold's crown, you laid down steel at the Sunken Abbey and chose quiet penance.",
      text: "Winters pass softly above the flooded arches of Ashwood Reach. While distant riders bring tales of iron thrones won and lost in blood, {name} tends the peat hearth, dries salvaged chronicles, and shelters every limping deserter who knocks on the chapel door. No bard sings your name in Valen's halls, yet for the first time in your life, the sleep you earn is unbroken."
    },

    end_warden: {
      ending: true,
      endingId: "end_warden",
      badge: "Shield of the Reach",
      title: "Warden of the Border",
      hint: "Earn the oath of Ashwood Border Keep and choose to guard the frontier instead of claiming a throne.",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      summaryReason: "Leaving the capital's bloodshed to rival lords, you took command of Ashwood Border Keep and forged a lasting sanctuary on the frontier.",
      text: "Whoever sits in Ironhold learns quickly not to send tax collectors past the Ashwood ridge without leave. Under the watchful lantern of {name}, the shattered watchtower grows into a sturdy frontier hold where harvest granaries stay full and bandits vanish at the sight of your patrols. You never wore Valen's crown—yet ten thousand border folk sleep safe because you chose their wall over a burning throne."
    },

    end_mercenary: {
      ending: true,
      endingId: "end_mercenary",
      badge: "Gold Over Crown",
      title: "Captain of the Gilded Banner",
      hint: "Earn the Gilded Company's token at Black Pass and ride south with Captain Varro.",
      image: "assets/images/loc_pass.webp",
      sound: "pass",
      summaryReason: "Trading a dying kingdom's iron throne for honest steel and southern gold, you rode out of Black Pass as captain of the Gilded Company.",
      text: "Before winter melts off Ironhold's valley, the yellow-and-black banners of the Gilded Company already fly across sun-baked southern trade roads. Riding at Captain Varro's flank—and soon leading your own hundred lances—{name} never bends the knee to a council or king again. In Valen they remember a ghost who slipped through Black Pass; in the south, merchant princes pay chests of silver merely to keep your banner on their side."
    },

    end_martyr: {
      ending: true,
      endingId: "end_martyr",
      badge: "The Last Stand",
      title: "The Pyre of Parley",
      hint: "Bar the burning gallery door during the betrayal at Ironhold's Council to buy the hostages' escape with your life.",
      image: "assets/images/loc_castle.webp",
      sound: "ashes",
      summaryReason: "When truce dissolved into slaughter, you barred the iron gallery door from within and stood alone so the unarmed could live.",
      text: "They find your notched steel beside the melted iron crossbar long after the flames die down—and seven broken spear shafts scattered across the flagstones before you. Every elder, scribe, and kitchen child you pushed down the postern stair reaches the valley alive. When Ironhold's bells are finally cast anew, one name is carved into the bronze above every lord and king: {name}, who held the gallery door when every oath in Valen broke."
    },

    // ==========================================
    // GRAND ENDINGS (5 STANDARD + 2 SECRET PRISMATIC)
    // ==========================================
    end_shadow: {
      ending: true,
      endingId: "end_shadow",
      badge: "Dagger in the Dark",
      title: "Justice from the Shadows",
      hint: "Uncover hidden treason and let sharp Intellect speak louder than steel.",
      image: "assets/images/loc_council.webp",
      sound: "castle",
      extraText: [
        {
          when: {
            flag: "kael_alive"
          },
          text: "Scout Kael becomes your first eyes along the northern trade roads, ensuring no lord raises a secret banner unseen."
        },
        {
          when: {
            flag: "steward_saved"
          },
          text: "In the Council chamber, the Eldest Steward you pulled from poison signs every quiet decree your network places on his desk."
        },
        {
          when: {
            flag: "border_oath"
          },
          text: "Far to the west, Ashwood Border Keep keeps its watchfires lit in your name, anchoring the frontier against deserters."
        },
        {
          when: {
            flag: "mercs_bought"
          },
          text: "Captain Varro's Gilded Company withdraws south across Black Pass without looting a single hamlet, honoring the bargain you struck."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "Because you pulled Ironhold's winter granaries from the flames, the capital survives the frost without bread riots."
        }
      ],
      summaryReason: "With sharp Intellect and sealed proof of treason, you dismantled the conspiracy without needing a crown.",
      text: "Before another sword can rise, you break the black wax and read Lord Vane's mercenary contract aloud before the Council and his own stunned captains. One by one, the northern knights lower their banners and bind their disgraced commander in iron. When the elders offer you the throne, {name}, you refuse—choosing instead to sit behind the curtain as Ironhold's unseen spymaster, the quiet mind that keeps Valen's peace alive."
    },

    end_lord: {
      ending: true,
      endingId: "end_lord",
      badge: "The Iron Sovereign",
      title: "The New Lord of Ironhold",
      hint: "Command the room with Charisma and back your claim with noble blood, royal charter, or the people's oath.",
      image: "assets/images/loc_throne.webp",
      sound: "throne",
      extraText: [
        {
          when: {
            flag: "kael_alive"
          },
          text: "Scout Kael kneels before the dais as your newly named Master of Outriders, wearing the iron stag upon a clean cloak."
        },
        {
          when: {
            flag: "steward_saved"
          },
          text: "The Eldest Steward stands beside your iron seat, binding the surviving noble houses to the charter with steady hands."
        },
        {
          when: {
            flag: "border_oath"
          },
          text: "Ashwood Border Keep becomes the first loyal march of your reign, its watchmen rewarded with full royal stores."
        },
        {
          when: {
            flag: "mercs_bought"
          },
          text: "Rather than bleeding the countryside, Captain Varro's Gilded lances escort spring merchant caravans under your royal writ."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "The families whose winter wheat you hauled from the burning granary are the first to raise {name}'s banner above the market square."
        },
        {
          when: {
            flag: "bane_of_vane"
          },
          text: "With Lord Vane humbled before his own knights in the inner bailey, no northern house dares whisper against your house again."
        }
      ],
      summaryReason: "Through commanding Charisma and true legitimacy, you united soldiers, elders, and common folk beneath one banner.",
      text: "When you speak in the ash-strewn hall, neither Vane's iron threat nor Black Crow's bitter fire can match the weight of your legitimacy. Council elders unbar the royal vaults while border villagers and weary levies alike bend the knee and chant your name. By the next thaw, the shattered banners of Valen hang side by side beneath the crest of {name}—and the road you walked in rags now leads straight to your seat in Ironhold."
    },

    end_blade: {
      ending: true,
      endingId: "end_blade",
      badge: "Unbroken Steel",
      title: "The Legendary Blade",
      hint: "Push Strength or Agility to its peak and carve your name through Ironhold by force.",
      image: "assets/images/loc_camp.webp",
      sound: "camp",
      extraText: [
        {
          when: {
            flag: "kael_alive"
          },
          text: "Weeks later on a muddy frontier road, Scout Kael rides alongside you long enough to trade a flask and swear Ironhold still speaks your name in awe."
        },
        {
          when: {
            flag: "border_oath"
          },
          text: "Whenever your travels pass Ashwood Ridge, the border watchmen throw open their gates and pour warm ale without asking a copper."
        },
        {
          when: {
            flag: "mercs_bought"
          },
          text: "South of Black Pass, Captain Varro's veterans still toast the lone warrior who outfought their champion and kept his word."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "Even bards who fear your steel remember that you stopped mid-siege to drag Ironhold's common folk clear of the burning granary."
        },
        {
          when: {
            flag: "bane_of_vane"
          },
          text: "Your duel with Lord Vane on the ash-strewn flagstones becomes the refrain of every winter tavern song from Saltport to the northern hills."
        }
      ],
      summaryReason: "Your unmatched mastery of combat broke the siege and forged a legend no lord could ever command.",
      text: "No council decree or noble seal won Ironhold—your steel did. Both factions part in silent awe as you walk past the empty throne, leaving the surviving lords to argue over stone and ink while you ride back toward the open frontier. For generations to come, tavern songs across Valen tell of {name}, the lone warrior who shattered the siege of Ironhold and vanished into the rain."
    },

    end_balance: {
      ending: true,
      endingId: "end_balance",
      badge: "Keeper of the Marches",
      title: "The Frontier Arbiter",
      hint: "Temper two distinct strengths without giving yourself over to any single extreme.",
      image: "assets/images/loc_road.webp",
      sound: "road",
      extraText: [
        {
          when: {
            flag: "kael_alive"
          },
          text: "Scout Kael rides at your flank across the frontier marches, turning two survivors of a rainy ambush into the realm's quiet shield."
        },
        {
          when: {
            flag: "steward_saved"
          },
          text: "Back in Ironhold, the Eldest Steward defends your frontier charter whenever impatient lords try to raise old tolls again."
        },
        {
          when: {
            flag: "border_oath"
          },
          text: "Ashwood Border Keep serves as the heart of your patrol network, linking distant hamlets to the capital's uneasy peace."
        },
        {
          when: {
            flag: "mercs_bought"
          },
          text: "Captain Varro clears Black Pass before the spring thaw, leaving the mountain trade road open to caravans once more."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "Saved from the siege flames, Ironhold's winter wheat feeds both city apprentices and border refugees until the first harvest."
        }
      ],
      summaryReason: "By balancing strength, wit, and nerve rather than chasing one extreme, you held the fractured border together.",
      text: "You claim neither crown nor shadow throne, knowing Valen is too bruised for another absolute ruler. Instead, you broker a fragile charter between Ironhold's elders, the northern garrisons, and the border hamlets—taking command of the frontier roads yourself. Peace in Valen remains hard and imperfect, yet as long as {name} patrols the marches, the realm does not burn."
    },

    end_ashes: {
      ending: true,
      endingId: "end_ashes",
      badge: "Ashes Beneath the Crown",
      title: "The Price of Doubt",
      hint: "Walk into the final hall without decisive proof, mastery, or leverage.",
      image: "assets/images/end_ashes.webp",
      sound: "ashes",
      extraText: [
        {
          when: {
            flag: "kael_alive"
          },
          text: "Only Scout Kael lingers by the smoking postern gate long enough to clasp your wrist before vanishing west into the rain."
        },
        {
          when: {
            flag: "border_oath"
          },
          text: "Far behind the smoke, Ashwood Border Keep bars its timber gate against the chaos—one small lamp still burning in a broken realm."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "At least the families you dragged from the burning granary reach the valley hills alive, carrying seed wheat out of the ruin."
        },
        {
          when: {
            flag: "council_fractured"
          },
          text: "With the Eldest Steward lost to poison before the siege even began, no voice remains inside Ironhold strong enough to summon another truce."
        }
      ],
      summaryReason: "Without decisive leverage, mastery, or proof at the final hour, the realm fractured into flame and ash.",
      text: "Your voice fails to carry above the clash of steel, and without decisive strength or proof in your grasp, the throne hall erupts one last time. Fire leaps from the tapestries to the high rafters as Lord Vane's knights and Black Crow's rebels drag each other down into the rubble. By sunrise, the throne of Valen stands buried beneath smoking timbers—and {name} walks back into the mud with nothing left to rule."
    },

    end_dawn: {
      ending: true,
      secret: true,
      endingId: "end_dawn",
      badge: "The Unbroken Crown",
      title: "The Bloodless Dawn",
      image: "assets/images/end_dawn.webp",
      sound: "throne",
      extraText: [
        {
          when: {
            flag: "charter_found"
          },
          text: "King Aldric's Last Charter hangs framed beneath the high arches, sealing foreign sellswords out of Valen's succession forever."
        },
        {
          when: {
            flag: "border_oath"
          },
          text: "Riders from Ashwood Border Keep escort the first spring supply wagons into Ironhold beneath banners of unbroken peace."
        },
        {
          when: {
            flag: "mercs_bought"
          },
          text: "Captain Varro salutes from Black Pass before marching the Gilded Company homeward, paid in peace rather than plunder."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "The winter granaries you rescued feed the entire valley through the thaw, turning a season of dread into Valen's first hopeful spring."
        },
        {
          when: {
            flag: "bane_of_vane"
          },
          text: "Having faced Lord Vane in the bailey and still chosen law over slaughter, {name} proves a fallen house can rise without becoming what destroyed it."
        }
      ],
      summaryReason: "By saving Kael and the Eldest Steward, exposing Vane's treason, winning the Council, halting the siege, and choosing mercy, you forged a bloodless dawn for Valen.",
      text: "Winter sunlight pours through Ironhold's high arches onto a hall unstained by fresh blood. Scout Kael and the Eldest Steward stand beside you as you break the black wax on Lord Vane's treason contract, stripping the northern warlord of his sword without a single duel. Even Black Crow's weary fighters kneel beside the northern levies as the Council lifts the blackened iron crown—not to a conqueror, nor to a shadow behind the curtain, but to {name}, the first ruler since King Aldric crowned in mercy rather than ash."
    },

    end_usurper: {
      ending: true,
      secret: true,
      endingId: "end_usurper",
      badge: "The Velvet Tyrant",
      title: "The Architect of Ruin",
      image: "assets/images/end_usurper.webp",
      sound: "throne",
      extraText: [
        {
          when: {
            flag: "kael_alive"
          },
          text: "Beside the granite pillar, Scout Kael realizes too late that the stranger who saved him on a rainy road was never a servant of the Council."
        },
        {
          when: {
            flag: "steward_saved"
          },
          text: "The Eldest Steward whose life you spared now stamps your iron edicts with trembling fingers, bound forever by a debt turned chain."
        },
        {
          when: {
            flag: "mercs_bought"
          },
          text: "Captain Varro's Gilded lances line Ironhold's battlements in gold and black—your private guard over a realm that dares not breathe without leave."
        },
        {
          when: {
            flag: "citadel_saved"
          },
          text: "Because you preserved the winter granaries, Ironhold's starving citizens obey the hand that holds both their bread and their fear."
        },
        {
          when: {
            flag: "bane_of_vane"
          },
          text: "Kneeling in irons before the dais, Lord Vane finally understands that vengeance was only the first piece you moved on the board."
        }
      ],
      summaryReason: "Playing double agent across every camp, spinning rival envoys into ruin, and pronouncing an iron verdict, you claimed Valen's throne through sheer Machiavellian mastery.",
      text: "Only when the blackened iron crown settles onto your brow do Lord Vane, Black Crow, and the pale Council elders finally see the entire board. Every defection, every whispered midnight hour, every bought mercenary lance, and every burned banner led to this single moment. Nobody dares lift steel in Ironhold's vaulted hall as {name} leans back into the cold iron seat—not the savior Valen prayed for, but the unseen architect who broke two armies against each other and took the ashes whole."
    }
  }
};

const ENDING_RULES = [
  {
    id: "end_dawn",
    all: [
      { flag: "kael_alive" },
      { flag: "treason_proof" },
      { flag: "steward_saved" },
      { flag: "council_swayed" },
      { flag: "truce_brokered" },
      { flag: "mercy_shown" }
    ]
  },
  {
    id: "end_usurper",
    all: [
      { flag: "double_agent" },
      { flag: "web_spun" },
      { flag: "iron_verdict" },
      { any: [{ flag: "treason_proof" }, { flag: "mercs_bought" }] }
    ]
  },
  { id: "end_shadow", all: [{ stat: "int", min: 8 }, { flag: "treason_proof" }] },
  {
    id: "end_lord",
    all: [
      { stat: "cha", min: 8 },
      { any: [{ item: "family_seal" }, { flag: "people_support" }, { item: "abbey_charter" }] }
    ]
  },
  { id: "end_blade", any: [{ stat: "str", min: 8 }, { stat: "agi", min: 8 }] },
  { id: "end_balance", twoStats: { min: 6 } },
  { id: "end_ashes", default: true }
];