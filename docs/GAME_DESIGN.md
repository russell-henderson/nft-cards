Here is `GAME_DESIGN.md` ready to add to the repo alongside PRD and ARCHITECTURE.

```markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# GAME_DESIGN.md  
## Neon Archivists: Archive Runs

---

## 1. Design Overview

### 1.1 Purpose

This document defines the gameplay system for Archive Runs.

It covers:

- Stats and how traits map to them  
- Run structure, node types, and encounter logic  
- Stat checks and outcomes  
- XP, levels, and perks  
- Item and inventory rules  
- Difficulty and balancing guidelines  

The goal is to keep the game:

- Short session and replay friendly  
- Easy to implement and tune  
- Clearly tied to the NFT metadata and traits  

### 1.2 Experience Targets

- Session length: 3 to 7 minutes per run  
- Nodes per run: 5 to 8 encounters  
- Initial level cap for Season 1: 10  
- Target feeling: light narrative strategy with real choices, not pure click through

---

## 2. Core Concepts

### 2.1 Archivist

An Archivist is both:

- An NFT on Base with visual traits  
- A game character with stats and a progression profile

Each Archivist has:

- Immutable traits from metadata  
- Derived base stats  
- Progression data: level, XP, and learned perks  
- Optional equipped items

### 2.2 Run

A Run is a single expedition into a shard.

- Defined as a sequence of nodes  
- Starts with a seed and the chosen Archivist  
- Ends in success, partial success, or failure  
- Grants XP and items based on performance

---

## 3. Stats and Trait Mapping

### 3.1 Core Stats

Each Archivist has four core stats:

1. **Focus**  
   - Precision, analysis, and pattern recognition  
   - Used for scan, decode, and puzzle type checks  

2. **Resolve**  
   - Nerves, persistence, and stress tolerance  
   - Used for risk, hazard, and pressure checks  

3. **Glitch Control**  
   - Stability when touching corrupted data  
   - Used for glitch events, chaos nodes, and boss style overrides  

4. **Link Capacity**  
   - How many items or relics can be slotted at once  
   - Controls build depth, not moment to moment checks  

Stat values are simple integers. For Season 1:

- Focus, Resolve, Glitch Control typically range from 6 to 18  
- Link Capacity ranges from 1 to 4  

### 3.2 Base Stat Formula

The backend derives base stats from traits as follows.

1. Start with baseline:

- Focus: 8  
- Resolve: 8  
- Glitch Control: 8  
- Link Capacity: 2  

2. Apply Order bonuses:

- Chronists  
  - Focus +3  
  - Glitch Control +1  

- Glitchweavers  
  - Glitch Control +3  
  - Focus +1  

- Scribes of Echo  
  - Focus +2  
  - Link Capacity +1  

- Null Wardens  
  - Resolve +3  
  - Glitch Control +1  

- Prism Keepers  
  - Focus +1  
  - Resolve +1  
  - Glitch Control +1  

3. Apply Role tweaks:

- Indexer  
  - Focus +1  

- Redactor  
  - Resolve +1  

- Restorer  
  - Resolve +1, Glitch Control +1  

- Cartographer  
  - Focus +1, Link Capacity +1  

- Listener  
  - Resolve +2  

4. Apply Origin Layer flavor bonuses:

- Layer 0: Prime Archive  
  - All stats +0, but future narrative hooks  

- Layer 1: Civic Grid  
  - Focus +1  

- Layer 2: Dream Circuit  
  - Glitch Control +1  

- Layer 3: Walled Garden  
  - Resolve +1  

- Layer 4: Lost Channel  
  - Focus +1, Glitch Control +1, then cap all stats at 18  

5. Clamp results:

- Focus, Resolve, Glitch Control min 6, max 18  
- Link Capacity min 1, max 4  

This keeps stats bounded and predictable while still giving variety.

### 3.3 Trait Influence Beyond Stats

Other traits affect content and probabilities.

**Primary Artifact**

- Changes starting item or passive effect  
- Examples:
  - Echo Lens: better scan outcomes and extra information hints  
  - Null Blade: better results on hazard and combat style nodes  
  - Memory Shard: better XP rewards on certain story nodes  

**Glitch Level**

- Stable  
  - Lower chance of extreme failures  
  - Slightly lower chance of rare item drops  

- Fractured  
  - Balanced risk and reward  

- Phased  
  - Slight increase in glitch node frequency and rare events  

- Overclocked  
  - Higher chance of big spikes, both very good and very bad  
  - Slight bonus to score on successful glitch checks  

**Alignment**

- Preservation, Liberation, Experimentation  
- Influences which narrative branches are unlocked and how global votes weight outcomes  
- May provide small modifiers on specific node tags later

---

## 4. Run Structure and Node System

### 4.1 Run Template

Each run is generated from:

- Archivist traits and stats  
- Mode and difficulty  
- A random seed

Target structure:

- Intro node  
- 3 to 6 core encounters  
- 1 final node (boss or climax)

### 4.2 Node Types

Nodes are categorized to organize content and balance.

1. **Story**  
   - Low or no stat checks  
   - Presents narrative context and minor branching  

2. **Challenge**  
   - Core stat checks  
   - Rewards XP and items on success  

3. **Hazard**  
   - Higher risk events  
   - Failure may inflict penalties or early end  

4. **Puzzle**  
   - Focus heavy checks or multi step decisions  
   - Designed for tradeoffs rather than pure success or fail  

5. **Social**  
   - Resolve and Focus checks with narrative outcomes  

6. **Boss**  
   - Final node for the run  
   - Often multi stat checks or staged outcomes  

### 4.3 Node Data Fields

Node objects follow the shape defined in `BACKEND_API.md`:

- `node_id`  
- `type`  
- `title`  
- `description`  
- `encounter_tags` (for example `["glitch", "risk-high"]`)  
- `choices` list with:
  - `choice_id`  
  - `label`  
  - `requires_stats`  
  - `requires_items`  
  - `hints` (difficulty and optional flavor)

### 4.4 Node Generation Rules

- First node is always type `story` with low stakes.  
- At least one node must strongly target each core stat across the run, if possible.  
- Glitch related nodes are more frequent for Glitchweavers and high Glitch Level Archivists.  
- Content selection uses tags plus a weighted random draw based on traits and difficulty.

---

## 5. Stat Checks and Outcomes

### 5.1 Randomness Model

Use a simple deterministic random function:

- Input seed: `(run_id, node_id, choice_id)`  
- PRNG produces repeatable results for debugging and fairness

No on chain randomness is required. All randomness is server side.

### 5.2 Check Formula

For a single stat check:

```

roll = random integer from 1 to 20
result_value = stat_value + roll
success if result_value >= difficulty

```

Where:

- `stat_value` is Focus, Resolve, or Glitch Control  
- `difficulty` depends on node and difficulty mode

Difficulty tiers:

- Easy: difficulty 8  
- Normal: difficulty 12  
- Hard: difficulty 16  
- Extreme: difficulty 20  

Nodes may have:

- Single stat check  
- Parallel checks (for example Focus and Glitch Control both evaluated)  
- Graded outcomes based on margin of success or failure

### 5.3 Outcome Types

Each choice resolves into one of:

- `success`  
- `partial_success`  
- `failure`  

Example mapping for a single check:

- Success: `result_value >= difficulty`  
- Partial success: `result_value >= difficulty - 3` but `< difficulty`  
- Failure: `result_value < difficulty - 3`

Each outcome:

- Changes the narration text  
- Affects rewards and penalties  
- May branch to different next nodes  

### 5.4 Score Calculation

Score is a simple, additive measure of performance.

Per node:

- Success: base 20 points plus difficulty modifier  
- Partial success: base 10 points  
- Failure: base 0 points, or negative 5 for specific hazards  

Difficulty modifier:

- Easy: +0  
- Normal: +5  
- Hard: +10  
- Extreme: +15  

Total run score is the sum across nodes, with optional bonus:

- Bonus for finishing the run without any failures  
- Bonus for high risk choices tagged as such  

Score feeds:

- Leaderboards  
- Achievements  
- Cosmetic unlock thresholds

---

## 6. XP, Levels, and Perks

### 6.1 XP Award

XP is awarded at run end.

Base formula:

```

base_xp = 10 * nodes_visited
success_bonus = 20 if outcome == success
partial_bonus = 10 if outcome == partial_success
failure_bonus = 0 if outcome == failure

risk_bonus = 5 * number_of_high_risk_nodes_succeeded
difficulty_multiplier = 1.0 for normal (later 0.75 easy, 1.25 hard)

total_xp = (base_xp + success_bonus + partial_bonus + risk_bonus) * difficulty_multiplier

```

Rounded to nearest integer.

### 6.2 Level Curve

Season 1 target levels for each Archivist:

- Level 1: 0 XP  
- Level 2: 100 XP  
- Level 3: 250 XP  
- Level 4: 450 XP  
- Level 5: 700 XP  
- Level 6: 1 000 XP  
- Level 7: 1 400 XP  
- Level 8: 1 900 XP  
- Level 9: 2 500 XP  
- Level 10: 3 200 XP  

These values can be adjusted but should keep early levels quick and later levels slower.

### 6.3 Level Up Effects

On level up:

- Show a clear notification at end of run  
- Apply perks according to level:

Example scheme:

- Level 2  
  - +1 to primary stat based on Order  

- Level 3  
  - Unlock first passive perk (for example small Focus bonus on scan nodes)  

- Level 4  
  - +1 to secondary stat and possibly Link Capacity +1 for specific Roles  

- Level 5  
  - Unlock cosmetic frame tier 1  

- Level 6  
  - Unlock second passive perk  

- Level 7  
  - +1 to chosen stat (player selects from two options)  

- Level 8  
  - Unlock cosmetic overlay  

- Level 9  
  - Small global bonus on XP gain  

- Level 10  
  - Prestige style title and achievement hook  

Exact perk values should remain small to avoid runaway advantage. The main reward is identity and access to higher content tiers.

---

## 7. Items and Inventory

### 7.1 Item Types

Season 1 keeps items simple:

1. **Upgrades**  
   - Small stat boosts or node type bonuses  
   - Example: Echo Lens upgrade that adds one reroll on Focus checks per run

2. **Consumables**  
   - One time effects consumed on a run  
   - Example: Stabilizer that mitigates one failure on a hazard node  

3. **Relics**  
   - Rarer items with narrative or cosmetic weight  
   - May become on chain badges in later phases  

### 7.2 Item Rarity

Basic rarity tiers:

- Common  
- Uncommon  
- Rare  
- Epic  
- Legendary  

Drop logic:

- Common and Uncommon from most successful runs  
- Rare from higher scores and risk nodes  
- Epic and Legendary only from specific events and boss achievements  

### 7.3 Inventory Rules

- Items are stored in the backend per wallet  
- Link Capacity limits how many items can be equipped per Archivist for a run  
- Unequipped items remain in the account inventory  
- Items can be shared across Archivists that share a wallet

Equip rules:

- Each item has a `slot` (for example artifact, support, wildcard)  
- Each Archivist has limited slots based on Link Capacity  
- Optional: some items restricted to certain Orders or Roles

---

## 8. Difficulty and Balancing

### 8.1 Difficulty Modes

Season 1 supports:

- Normal (default)  

Easy and Hard modes can be added later:

- Easy  
  - Lower difficulty values  
  - Lower rewards  

- Hard  
  - Higher difficulty values  
  - Higher rewards and special achievements  

### 8.2 Target Feel per Stat Range

For Normal mode:

- Stat 8 to 10  
  - Reasonable chance on Easy checks  
  - Unreliable on Normal and above  

- Stat 11 to 14  
  - Solid on Normal checks  
  - Challenged by Hard checks  

- Stat 15 to 18  
  - Strong on Normal and good on Hard  
  - Still challenged by Extreme checks  

This keeps lower stats viable with risk and higher stats rewarding but not guaranteed.

### 8.3 Balancing Pass Guidelines

When tuning content:

- Collect distributions of win rates by stat value and node tag  
- Aim for overall run success rate around 60 to 70 percent for level 1 to 3 Archivists  
- Ensure no single Order or Role dominates win rates by more than a reasonable margin  
- Adjust difficulty per node tag, not only globally  

---

## 9. Narrative Hooks and Global Story

### 9.1 Node Tags for Story

Tags are used both for balancing and story triggers, for example:

- `intro`  
- `glitch`  
- `memory`  
- `civic`  
- `dream`  
- `walled`  
- `lost-channel`  
- `boss`  
- `event-season1`  

Story tools can query run histories by tags to decide which chapters to unlock or which global votes to trigger.

### 9.2 Alignment and Votes

- Each Archivist has an Alignment trait  
- Global narrative votes can weight ballots by Alignment or simply by token count  
- Runs may set flags such as:
  - `preservation_choice_count`  
  - `liberation_choice_count`  
  - `experimentation_choice_count`  

These flags feed into season summaries and story direction.

---

## 10. Implementation Notes and Sync Points

- Backend and frontend must share stat formulas and difficulty tiers.  
- Any change to formulas or level curve must update:
  - This document  
  - Backend logic  
  - Client side hints and displays  

- For debugging, provide a developer configuration flag that:
  - Logs stat checks and rolls  
  - Allows deterministic seeds for repeated tests  

- For live play, limit logging of raw seeds and rolls to prevent reverse engineering of all outcomes.

---

## 11. Versioning

- Changes to stat formulas, XP curves, and level caps require a minor version bump in this file.  
- Changes that alter player facing behavior significantly require public release notes.  
- Historic versions should be kept for audit and balancing review.