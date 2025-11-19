# Game NFT COLLECTION

````markdown
---
Version: 1.1.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# Neon Archivists: Game Focused NFT Collection

## 1. Experience First Overview

**Project Name:** Neon Archivists  
**Ticker / Symbol:** NARCH  
**Collection Size:** 7 777 unique NFTs  
**Standard:** ERC-721A compatible  
**Chain:** Ethereum L2 (recommended: Base)  

### 1.1 Player Facing Summary

Neon Archivists is a collection of playable characters for a narrative strategy game called Archive Runs.

Players:

1. Mint or buy an Archivist.  
2. Use that Archivist in browser to run short missions called Runs.  
3. Make choices, earn XP and items, unlock titles and cosmetics.  
4. Vote with their Archivists on how the larger simulation story evolves.

The NFT is not just a profile picture. It is your save file, build, and identity across seasons.

### 1.2 Game Pillars

1. **Short, meaningful sessions**  
   - Each Run lasts around 3 to 7 minutes.  
   - Designed for desktop or mobile browser.

2. **Collection driven builds**  
   - Traits on your NFT map to stats and abilities.  
   - Owning multiple Archivists gives different play styles, not pure power creep.

3. **Low friction, low cost**  
   - Actual game logic runs off chain.  
   - On chain actions kept minimal and meaningful: mint, ownership, seasonal badges.

4. **Living narrative**  
   - Runs and community votes push the simulation timeline forward.  
   - Lore chapters unlock based on collective choices.

---

## 2. Core Game Design

### 2.1 High Level Concept

You play as a Neon Archivist, exploring corrupted shards of simulated worlds to rescue data, stabilize glitches, or rewrite events.

Each session is a Run:

- You select one Archivist.  
- The game spins up a small node (story node graph) seeded by your traits.  
- You navigate 5 to 8 nodes with choices and skill checks.  
- Outcome gives XP, items, and sometimes a permanent mark on your Archivist.

### 2.2 Core Loop

1. **Connect and Select**
   - Connect wallet.  
   - See your owned Archivists.  
   - Click one to inspect stats and perks.  
   - Press Start Run.

2. **Encounter Chain**
   - Game generates a node chain:
     - Encounters: puzzles, social choices, combat checks, hazards.  
     - Nodes draw on your Archivist traits and items.

3. **Choices and Checks**
   - Each node offers 2 to 3 options.  
   - Some checks are binary (success, fail), some are graded (partial success).  
   - Traits like Focus, Glitch Control, and Resolve apply.

4. **Rewards and Progress**
   - End of Run summary:
     - XP gained.  
     - New or upgraded item (if lucky).  
     - Score and leaderboard entry.  

5. **Meta Progress**
   - XP increases Archivist Level.  
   - Levels unlock new passive perks and cosmetic overlays.  
   - Some thresholds unlock new narrative chapters and community vote eligibility.

### 2.3 Session Structure

- Duration target: 3 to 7 minutes per Run.  
- Nodes per Run: 5 to 8 encounters.  
- Difficulty scaling:
  - Soft introduction for level 1 to 3.  
  - Branching difficulty for higher levels.

---

## 3. NFT Design For Gameplay

### 3.1 Supply and Roles

- Total supply: 7 777  
- Every NFT is a playable Archivist.  
- No separate free characters. Gameplay access is through:
  - An owned Archivist.  
  - Optional limited trial Archivists (non NFT) for onboarding.

### 3.2 Trait to Stat Mapping

Traits from the art and metadata directly affect gameplay.

**Gameplay Stats**

- **Focus**  
  - Affects success chance on analysis and pattern checks.  

- **Resolve**  
  - Affects success on risk and pressure based nodes.  

- **Glitch Control**  
  - Affects outcomes on glitch heavy nodes and chaos events.  

- **Link Capacity**  
  - Controls how many items and relics you can equip.

Each Archivist has a stat line, derived from core traits:

**Trait Categories**

1. **Order** (faction)  
   - Chronists: bonus Focus  
   - Glitchweavers: bonus Glitch Control  
   - Scribes of Echo: bonus Link Capacity  
   - Null Wardens: bonus Resolve  
   - Prism Keepers: balanced spread

2. **Role**  
   - Indexer: cheaper analysis choices.  
   - Redactor: better outcomes when you prune or censor data.  
   - Restorer: extra healing or stability events.  
   - Cartographer: more map and node preview info.  
   - Listener: improved social and negotiation outcomes.

3. **Origin Layer**  
   - Adds a small passive perk, such as:
     - Layer 0: more XP.  
     - Layer 2: more glitch events, but higher reward.  

4. **Primary Artifact**  
   - Starts as a signature item in your loadout.  
   - Echo Lens, Null Blade, Memory Shard, etc.  

5. **Glitch Level**  
   - Changes risk profile.  
   - Stable: fewer extreme failures.  
   - Overclocked: swingy, high reward, high risk.

6. **Alignment**  
   - Preservation, Liberation, Experimentation.  
   - Influences story branches and community votes.

### 3.3 Metadata Schema

Gameplay aware JSON:

```json
{
  "name": "Neon Archivist #04213",
  "description": "A Glitchweaver Redactor from Layer 2: Dream Circuit.",
  "image": "ipfs://QmExampleHash/4213.png",
  "external_url": "https://neonarchivists.xyz/token/4213",
  "attributes": [
    { "trait_type": "Order", "value": "Glitchweaver" },
    { "trait_type": "Role", "value": "Redactor" },
    { "trait_type": "Origin Layer", "value": "Layer 2: Dream Circuit" },
    { "trait_type": "Primary Artifact", "value": "Echo Lens" },
    { "trait_type": "Glitch Level", "value": "Phased" },
    { "trait_type": "Alignment", "value": "Experimentation" },
    { "trait_type": "Rarity Tier", "value": "Rare" },
    { "trait_type": "Level", "value": 4 },
    { "display_type": "number", "trait_type": "Focus", "value": 14 },
    { "display_type": "number", "trait_type": "Resolve", "value": 9 },
    { "display_type": "number", "trait_type": "Glitch Control", "value": 12 },
    { "display_type": "number", "trait_type": "Link Capacity", "value": 3 }
  ]
}
````

For MVP, Level and stats can be derived off chain from a separate profile store. Long term, Level and key stats can be mirrored on chain through a separate contract if desired.

---

## 4. Progression, Rewards, and Economy

### 4.1 Progression

Progression system is designed to be user friendly and efficient to implement.

**Archivist Level**

* XP per Run based on difficulty and success.
* Level curve tuned to keep early progress fast.
* Level thresholds unlock:

  * New passive perks.
  * Cosmetic frames and overlays.
  * Access to harder shards.

**Account Level**

* Optional account wide track across all Archivists.
* Rewards such as titles and UI cosmetics.

### 4.2 Items and Relics

Lightweight, mostly off chain at first.

* Items provide small bonuses for specific node types.
* Relics are rarer and can alter the flow of Runs.
* MVP: items stored in a player profile database keyed by wallet address.
* Future: high prestige relics minted as separate ERC-1155 badges.

### 4.3 Currency

To keep things simple and efficient:

* No fungible token at launch.
* Rewards are:

  * XP.
  * Items and relics in the profile store.
  * Seasonal badges as NFTs or on chain metadata entries.

If you later decide to add a token, that is a separate phase.

### 4.4 Monetization

* Primary mint revenue.
* Secondary royalties within reasonable limits.
* Optional cosmetic passes or story chapter passes post launch.
* No pay to win upgrades that unbalance gameplay.

---

## 5. Technical Architecture

### 5.1 High Level Layout

Components:

1. **Core NFT Contract**

   * ERC-721A for Neon Archivists.
   * Handles minting, ownership, and baseURI.

2. **Game Backend**

   * Stateless API plus player profile store.
   * Verifies wallet ownership via signatures.
   * Generates Runs and persists outcomes.

3. **Frontend Web Client**

   * React or Vue app.
   * Talks to blockchain for mint and contract reads.
   * Talks to backend for sessions, Runs, and profiles.

4. **Optional Badges Contract**

   * ERC-1155 for seasonal badges and relics.

### 5.2 On Chain vs Off Chain

**On Chain**

* Mint, transfer, ownerOf.
* Base URI for standard NFT metadata.
* Possibly storage of special flags like:

  * Founding season badge.
  * Prestige level flags.

**Off Chain**

* Run generation and resolution.
* Player XP, Level, items.
* Leaderboards.
* Narrative events and branches.

Ownership check for gameplay:

1. Frontend asks player to sign a message.
2. Backend recovers address.
3. Backend calls node provider or cached indexer to:

   * Confirm that `tokenId` is owned by address.
4. If yes, backend starts a Run.

No private keys ever touch backend. No on chain write required per Run for MVP.

### 5.3 Contracts Design Outline

**NeonArchivists.sol**

Key features:

* `maxSupply = 7777`
* `mintPrice` per token.
* `publicMintEnabled` flag.
* `allowlistMintEnabled` with merkle root or signature based allowlist.
* `maxPerWallet` guard.
* `reserveMint` for team and partners.

Core functions:

* `publicMint(uint256 quantity)`
* `allowlistMint(uint256 quantity, bytes32[] proof)` or similar
* `setBaseURI(string)`
* `setMintPrice(uint256)`
* `togglePublicMint()`
* `toggleAllowlistMint()`
* `withdraw(address payable to)`

**Badges.sol (Phase 2)**

* ERC-1155 for achievements and seasonal relics.
* `mintBadge(address to, uint256 id, uint256 amount)` restricted to game server key or multisig.

### 5.4 Game Backend

Recommended tech:

* FastAPI or Node with TypeScript.
* Database: Postgres or SQLite to start.

Key tables:

* `players` — wallet address, profile data.
* `archivists` — optional mirror of NFT traits for faster queries.
* `runs` — run id, address, archivist id, outcome, timestamp.
* `items` — per wallet item inventory.

Important endpoints:

* `POST /session/start`

  * Input: signed message, tokenId.
  * Validates ownership, creates a Run, returns first node.

* `POST /session/choice`

  * Input: runId, choiceId.
  * Processes node, returns next node or summary.

* `GET /profile`

  * Returns XP, Level, items, recent runs.

---

## 6. UX Flows

### 6.1 New Player Onboarding

1. Arrive on site.

2. Click Play.

3. See two options:

   * Try a demo Archivist (no wallet).
   * Connect wallet.

4. Demo flow:

   * Single Run with a pre built Archivist.
   * At end, call to action to mint or buy.

5. Wallet flow:

   * Connect wallet.
   * See owned Archivists or mint if none.
   * Select Archivist and start Run.

### 6.2 Mint Flow

1. Visit Mint page.

2. See:

   * Current price.
   * Remaining supply.
   * Network indicator.

3. Steps:

   * Connect wallet.
   * If allowlist phase: check eligibility and quota.
   * Choose quantity.
   * Click Mint and confirm transaction.
   * After confirmation, show owned Archivists with quick link to Play.

### 6.3 Play Flow

1. On Play page, user selects Archivist.
2. Click Start Run.
3. Backend creates Run and responds with first node.
4. User chooses options through the chain.
5. At completion, show:

   * Outcome summary.
   * XP and Level change.
   * New items.
   * Leaderboard position if relevant.

---

## 7. Roadmap and Phases

### 7.1 Phase 0 — Internal Prototype

Goal: Prove the game loop works and feels fun before full art and mint.

* Hardcode a small set of prototype Archivists.
* No blockchain. Use dummy accounts.
* Implement core Run generation and node system.
* Run internal tests and tune difficulty.

### 7.2 Phase 1 — NFT Launch Ready

Goal: Ship collection and basic game access.

* Finalize art and trait set.
* Create metadata and upload to IPFS or Arweave.
* Implement and test ERC-721A contract on testnet.
* Build mint page and connect to contract.
* Build basic backend with:

  * Ownership verification.
  * Simple Run system.
  * XP per Archivist.

### 7.3 Phase 2 — Live Game Season 1

Goal: Solidify Neon Archivists as a playable experience.

* Add more encounter types and relics.
* Introduce leaderboards and basic achievements.
* Launch Season 1 narrative arc with community votes.
* Optionally add Badges contract for on chain achievements.

### 7.4 Phase 3 — Expansion

Goal: Deepen in game systems and integrations.

* Add co operative or asynchronous multiplayer modes.
* Unlock new Origin Layers as seasonal content.
* Explore integrations with other projects or platforms.

---

## 8. Implementation Checklist

**Game Design**

* [ ] Finalize stat formulas from traits.
* [ ] Design node templates and encounter types.
* [ ] Balance XP curve and difficulty.

**Smart Contracts**

* [ ] Implement and test NeonArchivists ERC-721A.
* [ ] Write deployment script and verification script.
* [ ] Optionally implement Badges ERC-1155.

**Backend**

* [ ] Implement wallet signature verification.
* [ ] Implement Run creation and progression endpoints.
* [ ] Implement profile, XP, and item storage.
* [ ] Add monitoring and basic logging.

**Frontend**

* [ ] Build mint page and state handling.
* [ ] Build Play UI with node choices and animations.
* [ ] Build simple profile view and progression display.

**Operations**

* [ ] Set up staging and production environments.
* [ ] Prepare incident playbook for contract or backend issues.
* [ ] Publish clear docs for users and partners.

---
