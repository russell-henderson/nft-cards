---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# Product Requirements Document  
## Neon Archivists: Archive Runs

---

## 1. Overview

### 1.1 Product Summary

Neon Archivists is a game focused NFT project where each NFT is a playable character called an Archivist. Players use their Archivists in a browser based game called Archive Runs to explore corrupted shards of simulated worlds, make strategic choices, and earn progression rewards.

The NFT collection is not only a profile picture set. Each NFT is:

- A game character with traits that map directly to stats and abilities.  
- A progression record with levels, badges, and seasonal history.  
- A ticket to participate in narrative votes that shape the shared world.

### 1.2 Vision

Create a sustainable, player first NFT game where ownership supports and enhances a fun short session experience, instead of the game existing only to serve speculation. The project should be accessible, low friction, and easy to extend over multiple seasons.

### 1.3 Scope of This Document

This PRD defines:

- The player experience and feature set for the Neon Archivists NFT collection and Archive Runs game.  
- The minimum viable product for launch.  
- The roadmap features for the first two seasons.  
- Success criteria, constraints, and open questions.

Technical architecture, smart contract code, and implementation details live in `ARCHITECTURE.md` and related documents.

---

## 2. Problem Statement

Most NFT collections focus on art and trading, with little reason for holders to return after mint. Game projects that use NFTs often:

- Require heavy upfront investment before a player can even test the game.  
- Push complex on chain actions that increase cost and latency.  
- Do not align traits and rarity with meaningful game effects.

Players who enjoy narrative, strategy, and collection want:

- A low friction way to try the experience before buying.  
- A clear link between what they own and how the game plays.  
- Short but meaningful sessions that respect their time.  
- A sense that the world evolves based on their choices.

Neon Archivists aims to solve this by treating the NFT as a character and save file that is used in short, replayable runs, while keeping heavy logic off chain for speed and cost.

---

## 3. Goals and Objectives

### 3.1 Business Goals

- Successfully launch and mint a fixed supply NFT collection that funds initial development and early seasons of the game.  
- Build a durable player community that returns for new runs and story updates.  
- Establish Neon Archivists as a credible example of game first NFT design.

### 3.2 User Goals

Players should be able to:

- Try the game in less than two clicks.  
- Understand what makes each Archivist unique.  
- Complete a run in 3 to 7 minutes.  
- See clear progression for their Archivists over time.  
- Influence the shared story through votes tied to their NFTs.

### 3.3 Product Objectives

Within the first 6 months after launch:

- Reach a mint completion target (for example at least 60 percent of supply minted).  
- Reach a weekly active player count where at least 30 percent of holders play at least one run per week.  
- Run at least one narrative vote with a participation rate of at least 25 percent of unique holder wallets.

---

## 4. Target Users

### 4.1 Primary Audiences

1. **Narrative Collectors (Story Max)**  
   - Enjoy lore, world building, and faction identities.  
   - Motivation: Own a character that matters in the story and see that story evolve.

2. **System and Strategy Players (Builder Bree)**  
   - Enjoy optimizing builds, trying different paths, and understanding mechanics.  
   - Motivation: Use the same Archivist to explore different builds and node routes.

3. **Crypto Native Curators (Curator Cole)**  
   - Care about art, coherence, and long term brand value.  
   - Motivation: Hold well designed NFTs tied to a live project with ongoing activity.

### 4.2 Secondary Audiences

4. **New Web3 Players**  
   - Have basic familiarity with wallets or are willing to learn.  
   - Motivation: Try a lightweight game first, then decide if they want to mint.

---

## 5. Features and Requirements

### 5.1 MVP Feature Set

MVP covers the first playable release with NFT minting and a simple but complete Archive Runs loop.

#### 5.1.1 Neon Archivists NFT Collection

**Description**  
A collection of 7 777 ERC 721 compatible NFTs where each token represents a unique Archivist.

**User Stories**

- As a player, I want to own an Archivist whose traits affect gameplay so that my NFT feels meaningful in runs.  
- As a collector, I want rarity and visual variety that feels cohesive and tied to the world.

**Requirements**

- Fixed total supply of 7 777 NFTs.  
- Core trait categories:
  - Order (faction)  
  - Role  
  - Origin Layer  
  - Primary Artifact  
  - Glitch Level  
  - Alignment  
  - Rarity tier  
- Metadata follows standard NFT JSON schema and includes gameplay stats (Focus, Resolve, Glitch Control, Link Capacity) either directly or derivable from traits.  
- Art assets are final and hosted on IPFS or Arweave.

#### 5.1.2 Minting Flow

**Description**  
A clean mint page and flow that handles allowlist and public mint phases.

**User Stories**

- As a new user, I want to see if I can try the game before minting so that I feel safe.  
- As a buyer, I want to mint without confusion or hidden steps.

**Requirements**

- Single mint page with:
  - Collection summary, supply and price.  
  - Network status and switch prompts.  
  - Allowlist and public mint phases.  
- Allowlist mint with per wallet limits.  
- Public mint with per transaction and per wallet limits.  
- Clear error messages for wrong network, insufficient funds, and supply limits.  
- After mint, the user can see their Archivists and jump to the Play page.

#### 5.1.3 Archive Runs Game Loop

**Description**  
A browser based session game where players select an Archivist and complete short runs through a node chain of encounters.

**User Stories**

- As a player, I want to pick an Archivist and immediately start a run so that I can play with minimal friction.  
- As a player, I want my traits and stats to noticeably influence encounter outcomes so that my Archivist feels unique.  
- As a player, I want to see a clear run summary with rewards and progress.

**Requirements**

- Play page that shows all Archivists owned by the connected wallet.  
- Ability to start a run with a selected Archivist.  
- Each run consists of:
  - At least 5 encounters.  
  - Each encounter offers 2 to 3 choices.  
  - Some choices involve stat checks against Focus, Resolve, or Glitch Control.  
- Run resolution:
  - Success or failure per node.  
  - Overall run outcome.  
  - XP and items calculated and stored.  
- Target run duration of 3 to 7 minutes.

#### 5.1.4 Progression and Profile

**Description**  
Archivists gain XP and levels through runs. Player profile tracks performance.

**User Stories**

- As a player, I want to see my Archivists level up so that I feel long term progress.  
- As a player, I want to see basic stats like runs played and best scores.

**Requirements**

- XP awarded at the end of each run based on difficulty and outcome.  
- Level system per Archivist with a clear curve (for example level 1 to level 10 for Season 1).  
- Level based perks:
  - Small passive bonuses.  
  - Cosmetic frames or overlays.  
- Profile page that shows:
  - List of owned Archivists and levels.  
  - Recent runs and outcomes.  
  - Items and relics collected (even if items are simple in MVP).

#### 5.1.5 Onboarding and Demo Mode

**Description**  
Allow players to try the game before buying an NFT.

**User Stories**

- As a curious visitor, I want to try a run with a demo Archivist so that I can decide if the game is for me.  
- As a holder, I want newcomers to have an easy way to understand why my NFTs have value.

**Requirements**

- Play page offers a Demo Run option.  
- Demo uses a pre defined Archivist with fixed traits.  
- Demo run does not store permanent progress or grant on chain assets.  
- After Demo, user is prompted to mint or connect a wallet.

---

### 5.2 Roadmap Features (Post MVP)

The roadmap is intended for Season 1 and Season 2. It is subject to change based on community feedback and technical discovery.

#### 5.2.1 Seasonal Narrative Arcs

- Narrative chapters that unlock based on aggregate player outcomes and time gates.  
- Token gated access to full chapter content for holders.  
- Branching story events decided by holder votes.

#### 5.2.2 Achievement and Badge System

- Achievement system tied to runs and rare outcomes.  
- High tier achievements minted as ERC 1155 badges or similar.  
- Badge display on profile and external NFT platforms where possible.

#### 5.2.3 Leaderboards and Competitive Play

- Global and season based leaderboards (by high score, completion rate, or unique challenges).  
- Limited time events or modifiers to runs.

#### 5.2.4 Co operative and Asynchronous Modes

- Co operative runs where multiple players contribute to a shared node chain.  
- Asynchronous challenges where players attempt the same seeded shard.

#### 5.2.5 Integrations

- API or SDK for partners to reference Archivist traits and stats.  
- Optional connection to other projects or platforms for cross over events.

---

## 6. Success Metrics

### 6.1 Launch Metrics

- Percentage of total supply minted within 60 days.  
- Number of unique wallets that mint or hold at least one Archivist.  
- Number of unique wallets that complete at least one run in the first 30 days.

### 6.2 Engagement Metrics

- Weekly active players (wallets that complete at least one run per week).  
- Average runs per active player per week.  
- Average run completion rate and average session length.  
- Percentage of holders who participate in narrative votes.

### 6.3 Retention and Satisfaction

- Holder retention at 3 months and 6 months.  
- Percentage of holders who return to play after 30, 60, and 90 days.  
- Qualitative feedback from community surveys or channels.

---

## 7. Constraints and Assumptions

### 7.1 Constraints

- Development resources are limited. MVP must be achievable by a small team.  
- Gas costs and transaction times must stay low. Hence the focus on an L2 chain and off chain game logic.  
- Legal and regulatory boundaries may restrict use of native tokens for rewards at launch.

### 7.2 Assumptions

- Target users are comfortable connecting a wallet in a browser and can follow basic instructions to bridge to an L2 if needed.  
- Community will provide useful feedback for balancing and feature prioritization.  
- Art and metadata generation will complete before final contract deployment and mint.

---

## 8. Out of Scope

For the MVP and first two seasons, the following are explicitly out of scope:

- Full on chain game logic where every action is a transaction.  
- Native fungible token with liquidity pools or staking.  
- Real money gambling or wagering features.  
- Mobile native apps for iOS or Android. Initial delivery is browser based only.  
- Complex guild systems or deep social graphs within the client.

These may be revisited after a stable core loop and community have been established.

---

## 9. Dependencies

- Smart contract libraries and frameworks (OpenZeppelin, chosen L2 toolchain).  
- IPFS or Arweave hosting provider and pinning service.  
- Game backend infrastructure (hosting, database, monitoring).  
- Wallet connection libraries such as wagmi, RainbowKit, or similar.  
- Community and communication platforms (Discord or equivalent).

---

## 10. Open Questions

1. Final choice of L2 network (for example Base, Polygon, or another).  
2. Exact IP rights granted to holders (full commercial rights or a defined license).  
3. Whether Archivist level and progression need on chain representation beyond badges.  
4. How strict seasonal resets should be:
   - Soft reset: only leaderboards and events.  
   - Harder reset: some progression elements roll over in a limited way.  
5. Balance between narrative votes on chain versus off chain tools.  
6. Long term monetization model beyond primary sales and secondary royalties while staying friendly to players.

---

## 11. Versioning and Governance

- This PRD is the source of truth for product scope.  
- Changes are proposed through pull requests, reviewed, and versioned in the front matter.  
- Major changes that affect holders are communicated publicly before implementation.

