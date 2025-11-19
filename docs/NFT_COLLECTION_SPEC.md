# `NFT_COLLECTION_SPEC.md`

````markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# Neon Archivists: NFT Collection Specification

## 1. High Level Overview

**Project Name:** Neon Archivists  
**Ticker / Symbol:** NARCH  
**Collection Size:** 7 777 unique NFTs  
**Standard:** ERC-721A compatible (gas efficient)  
**Chain:** Ethereum Layer 2 (Base or Polygon, final choice at build time)  

**Core Concept:**  
Neon Archivists is a story driven character collection. Each NFT represents a digital archivist who preserves fragments of simulated worlds. Holders can unlock lore drops, vote on narrative branches, and access gated tools or content around simulated timelines.

The collection is designed to be:

- **Lore rich:** Each token carries a short narrative seed plus traits that connect to larger story arcs.  
- **Utility aware:** Gated channels, voting on story branches, and access to seasonal drops.  
- **Technically sound:** Clean contract architecture, standard metadata, and a clear upgrade path to dynamic metadata later.

---

## 2. Product Requirements (PRD Layer)

### 2.1 Problem Statement

There are many avatar collections with shallow backstories and little to do after mint. Collectors who love narrative, world building, and systems thinking want NFTs that keep evolving through story and utility, not just speculation.

Neon Archivists aims to provide:

- A focused collection with clear story and identity.  
- Ongoing narrative updates that reference on chain traits.  
- Simple but real utility: access, votes, tools, and occasional airdrops.

### 2.2 Goals and Objectives

**Primary Goals**

1. Launch a fully documented, production ready NFT collection that can be audited and extended.  
2. Deliver a coherent brand and lore that resonates with narrative first collectors.  
3. Provide holders with tangible ongoing value: gated content, governance over story branches, periodic perks.

**Measurable Objectives**

- Mint out at least 60 percent of supply within 60 days of launch.  
- Achieve at least 30 percent holder participation in story votes.  
- Maintain contract and metadata uptime of 99.9 percent.  
- Keep average transaction cost for mint under a target threshold on chosen L2.

### 2.3 Target Users

- **Narrative collectors:** People who enjoy on chain lore, factions, and world building.  
- **Crypto native users:** Comfortable with MetaMask and L2 networks.  
- **Creators and builders:** People who might use the Archivists as avatars in their own tools, stories, or dapps.  

Personas:

1. **Story Max:** Reads lore, participates in votes, cares about rarity and narrative roles.  
2. **Builder Bree:** Uses NFTs as identity in apps, wants simple integration and clear metadata schema.  
3. **Curator Cole:** Focuses on art and brand quality, cares about long term coherence and seriousness.

### 2.4 Features and Requirements

#### MVP Features

1. **Fixed Supply NFT Collection**
   - 7 777 unique ERC-721 tokens.
   - On chain ownership, off chain media hosted on IPFS or Arweave.

2. **Minting Experience**
   - Public mint page with:
     - Connect wallet.
     - Network detection and switch prompt.
     - Mint allocation display.
   - Allowlist and team reserve logic.

3. **Metadata and Traits**
   - Standard NFT metadata JSON.
   - Rich attribute system that supports rarity and story structures.

4. **Holder Utility**
   - Token gated Discord or community space.  
   - On site token gating for lore chapters and tools.  

5. **Operational Tooling**
   - Admin dashboard or simple scripts for:
     - Pausing mint.
     - Setting base URI.
     - Withdrawing funds.
     - Managing allowlists.

#### Roadmap Features (Post MVP)

1. **Story Voting**
   - On chain or off chain voting tied to token IDs.  
   - Branching narrative that references winning choices.

2. **Dynamic Lore Updates**
   - Off chain lore entries keyed by token ID.  
   - Potential future dynamic metadata (optional).

3. **Seasonal Airdrops**
   - Companion items or artifacts as separate ERC-1155 or ERC-721 collections.

4. **Interoperability Hooks**
   - Clear metadata for use in other dapps or games.  
   - Public API for trait and lore lookup.

#### Non Functional Requirements

- Contracts are readable, audited, and use standard libraries (OpenZeppelin).  
- Gas efficiency through ERC-721A or equivalent.  
- Mint site responsive and accessible.  
- No reliance on a single centralized server for media or metadata.

### 2.5 Success Metrics

- Mint completion percentage and timeframe.  
- Holder retention over 6 and 12 months.  
- Participation rates in votes and gated events.  
- Community metrics such as Discord activity, newsletter open rates.

### 2.6 Constraints and Assumptions

- Constraints:
  - Budget for art, audit, and infra is finite and must remain lean.  
  - No custom on chain game for MVP.  

- Assumptions:
  - Primary sale is enough to cover art and initial infra.  
  - Team can maintain a modest cadence of lore drops without a full time writer staff.  

### 2.7 Out of Scope

- Full on chain game mechanics.  
- Complex on chain upgrades such as soulbound conversions.  
- Native token with liquidity and staking at launch.

### 2.8 Open Questions

- Final choice of L2 network (Base, Polygon, other).  
- Whether voting will be fully on chain or delegated to off chain tools such as Snapshot.  
- Extent of IP rights granted to holders (full commercial vs restricted).

---

## 3. Collection Design and Metadata

### 3.1 Supply and Distribution

- Total supply: 7 777  
- Distribution:
  - 7 000 public mint  
  - 500 team and collaborators  
  - 277 community rewards and partnerships  

### 3.2 Rarity Structure

**Rarity Tiers**

- Common: 60 percent  
- Uncommon: 25 percent  
- Rare: 10 percent  
- Epic: 4 percent  
- Legendary: 1 percent  

Rarity is determined by combinations of traits across the following categories.

### 3.3 Trait System

Core trait categories:

1. **Order** (the Archivist faction)
   - Chronists  
   - Glitchweavers  
   - Scribes of Echo  
   - Null Wardens  
   - Prism Keepers  

2. **Role**
   - Indexer  
   - Redactor  
   - Restorer  
   - Cartographer  
   - Listener  

3. **Origin Layer**
   - Layer 0: Prime Archive  
   - Layer 1: Civic Grid  
   - Layer 2: Dream Circuit  
   - Layer 3: Walled Garden  
   - Layer 4: Lost Channel  

4. **Primary Artifact**
   - Data Key  
   - Echo Lens  
   - Null Blade  
   - Memory Shard  
   - Tuning Orb  

5. **Glitch Level**
   - Stable  
   - Fractured  
   - Phased  
   - Overclocked  

6. **Alignment**
   - Preservation  
   - Liberation  
   - Experimentation  

7. **Visual Traits**
   - Background (various color and environment treatments).  
   - Body type (silhouette variations).  
   - Head gear, clothing, accessories.  
   - Overlay effects (scanlines, bloom, chromatic fringe).

### 3.4 Metadata Schema

Example metadata JSON:

```json
{
  "name": "Neon Archivist #04213",
  "description": "Neon Archivists is a story driven collection of digital archivists preserving the memories of simulated worlds.",
  "image": "ipfs://QmExampleHash/4213.png",
  "external_url": "https://neonarchivists.xyz/token/4213",
  "attributes": [
    { "trait_type": "Order", "value": "Glitchweaver" },
    { "trait_type": "Role", "value": "Redactor" },
    { "trait_type": "Origin Layer", "value": "Layer 2: Dream Circuit" },
    { "trait_type": "Primary Artifact", "value": "Echo Lens" },
    { "trait_type": "Glitch Level", "value": "Phased" },
    { "trait_type": "Alignment", "value": "Experimentation" },
    { "trait_type": "Rarity Tier", "value": "Rare" }
  ]
}
````

Metadata hosting:

* Media: IPFS or Arweave directory with numbered PNG files.
* JSON: IPFS or Arweave directory with numbered JSON files.
* Contract: uses base URI and token ID suffix pattern `${baseURI}/{tokenId}.json`.

---

## 4. Technical Architecture

### 4.1 System Overview

Components:

1. **Smart Contracts**

   * Core ERC-721A collection contract.
   * Optional airdrop or companion contracts later.

2. **Off Chain Infrastructure**

   * Metadata hosting on IPFS / Arweave.
   * Simple backend for allowlist and analytics (optional).

3. **Frontend Mint Site**

   * Static frontend (Next.js, Vite, or similar).
   * Wallet connection via wagmi or ethers.

4. **Admin Ops**

   * Scripts for deployment, verification, and contract interaction.
   * Monitoring of events and errors.

### 4.2 Architecture Diagram (Mermaid)

```mermaid
flowchart LR
    User[Collector Wallet] -- mint / read --> Contract[Neon Archivists ERC-721A]
    Contract -- tokenURI --> IPFS[IPFS/Arweave Metadata]
    User --> MintSite[Mint Website]
    MintSite -- read state --> Contract
    Admin[Team Wallet] --> Contract
    Admin --> Tools[Admin Scripts / Dashboard]
    Tools --> Contract
```

### 4.3 Technology Stack

* **Smart contracts:** Solidity, OpenZeppelin, ERC-721A.
* **Development framework:** Hardhat or Foundry.
* **Frontend:** React with Vite or Next.js, wagmi or similar wallet hooks.
* **Storage:** IPFS or Arweave via Pinata, NFT.storage, or equivalent.
* **Analytics:** Simple event indexing (Dune, Flipside) or custom lightweight backend.

### 4.4 Contract Design

Key features:

* ERC-721A inheritance for gas efficient batch minting.

* `onlyOwner` functions for admin actions:

  * Set base URI.
  * Pause or unpause mint.
  * Withdraw funds.
  * Configure mint price and per wallet limits.

* Mint phases:

  * Allowlist mint with merkle proof or signed voucher.
  * Public mint with per transaction and per wallet limits.

* Safety features:

  * Reentrancy guard on payable functions.
  * Use of `withdraw` pattern to avoid sending funds to arbitrary addresses inside contract logic.
  * Guardrails that prevent exceeding max supply.

### 4.5 APIs and Integrations

* On chain API is purely contract based.
* Off chain integrations:

  * OpenSea, Blur, and similar marketplaces via standard ERC-721 interface.
  * Optional token gated endpoints on the frontend backend:

    * `GET /lore/:tokenId`
    * `GET /holder-tools` with signature or token ownership check.

### 4.6 Security and Compliance

* Use audited libraries from OpenZeppelin.
* External audit recommended once contract stabilizes.
* Admin keys ideally held by multisig.
* Clear terms around royalties, IP rights, and privacy in web site legal pages.

---

## 5. Brand and Design Guidelines

### 5.1 Brand Identity

**Mission:**
Preserve the stories of simulated worlds and invite holders to co create their evolution.

**Personality:**
Futurist, reflective, slightly mysterious, but still human centered and approachable.

**Voice and Tone:**

* Clear and direct, with subtle poetic touches.
* Avoid condescending jargon.
* Occasional in universe phrases such as “archive,” “layer,” “echo.”

### 5.2 Visual Identity

**Logo:**

* Simple mark that combines an eye or lens motif with a archive box or crystal.
* Works as a single color glyph and as a full neon gradient.

**Color Palette (examples)**

* Deep Background: `#040612`
* Neon Cyan: `#38E8FF`
* Neon Magenta: `#FF3CBE`
* Accent Orange: `#FF9F40`
* Soft Gray: `#A0A4B8`
* Off White: `#F5F5FA`

**Typography**

* Display: Space Grotesk or similar geometric sans.
* Body: Inter or Manrope for legibility in UI.

Usage:

* Large headings with display font.
* Body text and labels with body font.
* Consistent line height and spacing.

### 5.3 UI and UX Guidelines

Mint site elements:

* Hero section with concise explanation and mint button.
* Clear steps: Connect, Select quantity, Mint.
* Explicit network and price information.
* Good error messages for insufficient funds, wrong chain, max per wallet, etc.
* Simple navigation: Home, Lore, FAQ, Contract link.

Accessibility:

* Sufficient contrast, keyboard navigable buttons, alt text for imagery.
* Animations optional and subtle.

---

## 6. Lifecycle and Roadmap

### 6.1 Pre Launch

* Finalize art and trait set.
* Generate collection and metadata.
* Deploy contracts to testnet.
* Run internal QA for mint flows.
* Publish documentation and website with testnet demo.

### 6.2 Launch

* Deploy to mainnet L2.
* Verify contract on block explorer.
* Open allowlist mint window.
* Open public mint once allowlist ends or threshold reached.
* Communicate clearly about mint progress and remaining supply.

### 6.3 Post Launch (First 90 Days)

* Release initial lore chapters that reference Orders and Origin Layers.
* Open token gated channels and holder profiles.
* Run first voting event for narrative branch or next feature priority.
* Start work on first companion drop or seasonal event.

### 6.4 Long Term

* Maintain steady but sustainable cadence of small improvements and story beats.
* Periodic snapshots to reward long term holders.
* Explore integration opportunities with story focused games or apps.

---

## 7. Implementation Checklist

**Smart Contracts**

* [ ] Finalize contract interface and variables.
* [ ] Implement and test mint functions for all phases.
* [ ] Write end to end tests for supply caps and limits.
* [ ] Deploy to testnet and run test mint.

**Art and Metadata**

* [ ] Finalize trait list and distribution.
* [ ] Generate images and JSONs.
* [ ] Pin media and metadata to IPFS or Arweave.
* [ ] Confirm URIs and sample tokens render correctly.

**Frontend**

* [ ] Implement mint page and wallet connection.
* [ ] Integrate contract ABI and calls.
* [ ] Add status indicators and error handling.
* [ ] Add FAQ, roadmap, and contract links.

**Ops and Governance**

* [ ] Define multisig or admin key management.
* [ ] Document emergency procedures (pause mint, update URI if necessary).
* [ ] Publish clear IP and royalty terms.
* [ ] Set up community channels and moderation.