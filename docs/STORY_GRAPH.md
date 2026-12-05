# Crown of Ashes — Interactive Story Graph

> Bu dosya `npm run graph` (`scripts/generate_graph.js`) ile `js/story_data.js` üzerinden otomatik üretilmiştir.

## Özet Metrikler

| Metrik | Değer |
| :--- | :---: |
| Toplam Perde (Act) | 8 |
| Oynanabilir Sahne | 40 |
| Toplam Final | 13 (6 Erken + 5 Ana + 2 Prizmatik Gizli) |
| Toplam Seçenek | 154 (39 Stat Check · 15 Combat) |
| Eşya / Yadigâr | 8 |
| Anlatı Bayrağı | 39 |

## Perde Akış Diyagramı

```mermaid
flowchart TD
  classDef scene fill:#1e2430,stroke:#c29d53,color:#f5ebd6,stroke-width:1.5px;
  classDef early fill:#3b2618,stroke:#d9822b,color:#fbe9d0,stroke-width:2px;
  classDef grand fill:#1a3326,stroke:#5cb874,color:#e7f8ec,stroke-width:2px;
  classDef ashes fill:#3a1c1c,stroke:#c45454,color:#f8e6e6,stroke-width:2px;
  classDef secret fill:#2c1b3d,stroke:#c77dff,color:#f7e6ff,stroke-width:2.5px;
  classDef evalNode fill:#2b2116,stroke:#f2b63d,color:#ffe399,stroke-width:2px;

  subgraph ACT_1["Act I (4 Scenes)"]
    s1_01["s1_01: Rainy Crossroads"]:::scene
    s1_02["s1_02: Bandit Ambush"]:::scene
    s1_03["s1_03: The Wounded Scout"]:::scene
    s1_04["s1_04: The Oakhaven Crossroads"]:::scene
  end

  subgraph ACT_2["Act II (6 Scenes)"]
    s2_a1["s2_a1: The Northern Camp"]:::scene
    s2_a2["s2_a2: The Captured Spy"]:::scene
    s2_a3["s2_a3: The Command Ledger"]:::scene
    s2_b1["s2_b1: The Thornwood Hollow"]:::scene
    s2_b2["s2_b2: The Tax Convoy"]:::scene
    s2_b3["s2_b3: The Royal Courier"]:::scene
  end

  subgraph ACT_3["Act III (6 Scenes)"]
    s3_a1["s3_a1: The Saltport Sea-Gate"]:::scene
    s3_a2["s3_a2: The Sellsword Dock"]:::scene
    s3_a3["s3_a3: The Midnight Pier"]:::scene
    s3_b1["s3_b1: The Saltcellar Tavern"]:::scene
    s3_b2["s3_b2: The Black Fleet"]:::scene
    s3_b3["s3_b3: The Harbor Fog"]:::scene
  end

  subgraph ACT_4["Act IV (6 Scenes)"]
    s4_01["s4_01: Ashwood Crossroads"]:::scene
    s4_02a["s4_02a: The Flooded Cloister"]:::scene
    s4_03a["s4_03a: The Sunken Vaults"]:::scene
    s4_02b["s4_02b: The Siege of Ashwood Keep"]:::scene
    s4_03b["s4_03b: The Watchtower Oath"]:::scene
    s4_04["s4_04: The Abbot's Crucible"]:::scene
  end

  subgraph ACT_5["Act V (5 Scenes)"]
    s5_01["s5_01: The Frozen Causeway"]:::scene
    s5_02["s5_02: Parley with the Gilded Captain"]:::scene
    s5_03["s5_03: Blood on the Bridge"]:::scene
    s5_04["s5_04: The Sellsword's Offer"]:::scene
    s5_05["s5_05: Descent into the Valley"]:::scene
  end

  subgraph ACT_6["Act VI (5 Scenes)"]
    s6_01["s6_01: The Truce Pavilion"]:::scene
    s6_02["s6_02: The Poisoned Goblet"]:::scene
    s6_03["s6_03: Midnight Audiences"]:::scene
    s6_04["s6_04: The Council of Ironhold"]:::scene
    s6_05["s6_05: The Night of Falling Banners"]:::scene
  end

  subgraph ACT_7["Act VII (5 Scenes)"]
    s7_01["s7_01: Eve of the Siege"]:::scene
    s7_02["s7_02: The Outer Ward Breach"]:::scene
    s7_03["s7_03: Fire at the Gate"]:::scene
    s7_04["s7_04: The Burning Granaries"]:::scene
    s7_05["s7_05: The Inner Bailey Reckoning"]:::scene
  end

  subgraph ACT_8["Act VIII (3 Scenes)"]
    s8_01["s8_01: The Shattered Threshold"]:::scene
    s8_02["s8_02: The Last Reckoning"]:::scene
    s8_03["s8_03: Judgment of Valen"]:::scene
  end

  subgraph EARLY_ENDINGS["Early / Alternative Endings (6)"]
    end_exile(["The Saltbound Exile"]):::early
    end_chains(["Chains of Ironhold"]):::early
    end_vow(["The Silent Vow"]):::early
    end_warden(["Warden of the Border"]):::early
    end_mercenary(["Captain of the Gilded Banner"]):::early
    end_martyr(["The Pyre of Parley"]):::early
  end

  EVAL{"Final Evaluation<br/>(ENDING_RULES)"}:::evalNode

  subgraph GRAND_ENDINGS["Grand Endings (7)"]
    end_shadow(["Justice from the Shadows"]):::grand
    end_lord(["The New Lord of Ironhold"]):::grand
    end_blade(["The Legendary Blade"]):::grand
    end_balance(["The Frontier Arbiter"]):::grand
    end_ashes(["The Price of Doubt"]):::ashes
    end_dawn(["★ SECRET: The Bloodless Dawn"]):::secret
    end_usurper(["★ SECRET: The Architect of Ruin"]):::secret
  end

  s1_01 --> s1_02
  s1_02 --> s1_03
  s1_03 --> s1_04
  s1_04 --> s2_a1
  s1_04 --> s2_b1
  s2_a1 --> s2_a2
  s2_a2 --> s2_a3
  s2_a3 --> s3_a1
  s2_a3 --> s3_b1
  s2_b1 --> s2_b2
  s2_b2 --> s2_b3
  s2_b3 --> s3_b1
  s2_b3 --> s3_a1
  s3_a1 --> s3_a2
  s3_a2 --> s3_a3
  s3_a3 -. "item:smuggler_pass / item:gold_pouch" .-> end_exile
  s3_a3 --> s4_01
  s3_a3 -. "COMBAT AGI 6 FAIL" .-> end_chains
  s3_b1 --> s3_b2
  s3_b2 --> s3_b3
  s3_b3 -. "item:smuggler_pass / flag:wanderer" .-> end_exile
  s3_b3 --> s4_01
  s3_b3 -. "COMBAT STR 6 FAIL" .-> end_chains
  s4_01 --> s4_02a
  s4_01 --> s4_02b
  s4_02a --> s4_03a
  s4_03a --> s4_04
  s4_02b --> s4_03b
  s4_03b --> s4_04
  s4_04 --> s5_01
  s4_04 -.-> end_vow
  s4_04 -. "flag:border_oath" .-> end_warden
  s5_01 --> s5_02
  s5_02 --> s5_03
  s5_03 --> s5_04
  s5_04 -. "item:gilded_token" .-> end_mercenary
  s5_04 --> s5_05
  s5_05 --> s6_01
  s6_01 --> s6_02
  s6_02 --> s6_03
  s6_03 --> s6_04
  s6_04 --> s6_05
  s6_05 --> s7_01
  s6_05 -.-> end_martyr
  s7_01 --> s7_02
  s7_02 --> s7_03
  s7_03 --> s7_04
  s7_04 --> s7_05
  s7_05 --> s8_01
  s8_01 --> s8_02
  s8_02 --> s8_03
  s8_03 --> EVAL
  EVAL -- "#1 SECRET" --> end_dawn
  EVAL -- "#2 SECRET" --> end_usurper
  EVAL -- "#3" --> end_shadow
  EVAL -- "#4" --> end_lord
  EVAL -- "#5" --> end_blade
  EVAL -- "#6" --> end_balance
  EVAL -- "#7 DEFAULT" --> end_ashes
```
