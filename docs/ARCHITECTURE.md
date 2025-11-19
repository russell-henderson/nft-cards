Here is a complete `ARCHITECTURE.md` with chain information and a strong focus on low gas cost and efficiency.

````markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# ARCHITECTURE.md  
## Neon Archivists: Archive Runs

---

## 1. System Overview

### 1.1 Purpose

This document describes the technical architecture for Neon Archivists and the Archive Runs game. It defines the on chain contracts, off chain backend, frontend client, and supporting infrastructure, with a strong emphasis on:

- Low gas cost and efficient on chain design  
- Simple and secure integration between contracts and game backend  
- A clear separation between ownership (on chain) and gameplay (off chain)

### 1.2 High Level Summary

Neon Archivists uses an Ethereum Layer 2 network as the primary execution environment. The NFT contract is lean and handles ownership, minting, and metadata. All gameplay logic, including runs, XP, items, and narrative events, lives off chain in a controlled backend that reads ownership from the chain.

Key principles:

- On chain for ownership, provenance, and scarce badges  
- Off chain for game logic, progression, and dynamic data  
- Efficient, batch friendly contracts to reduce gas cost  
- Minimal required transactions for players

---

## 2. Chain and On Chain Design

### 2.1 Chain Selection

**Primary Network (recommended):**

- **Base mainnet**  
  - Ethereum Layer 2 that inherits security from Ethereum while providing significantly lower fees.  
  - Strong ecosystem alignment with standard Ethereum tooling.  
  - Good support from existing infrastructure providers and block explorers.

**Test Network:**

- **Base Sepolia** (or the current Base testnet at implementation time)  
  - Used for internal testing, QA, and dry runs of mint and gameplay connection.

### 2.2 Rationale for Base and L2 Focus

- Gas fees are materially lower than Ethereum mainnet which improves user experience during mint and reduces friction for any future on chain interactions.  
- Transactions settle through Ethereum with rollup security which maintains strong trust assumptions.  
- Tooling is compatible with common stacks such as Hardhat, Foundry, and standard EVM libraries.  
- Using a single primary L2 keeps operational complexity low while still allowing future bridging or deployment to other chains if needed.

If the project later expands, deployments to other EVM chains or L2s can be treated as separate environments with mirrored contracts and metadata.

### 2.3 Gas and Efficiency Strategy

Neon Archivists is explicitly designed to keep gas costs low for users and the team.

Key strategies:

1. **Lean Contracts**  
   - Use ERC 721A for gas efficient batch minting.  
   - Avoid per token on chain storage beyond what is strictly required for ERC 721 compliance.  
   - Use a single `baseURI` with numeric token IDs to keep token URI logic simple.

2. **Limited On Chain Writes**  
   - Only critical actions require transactions:
     - Minting  
     - Transfers (handled by the standard ERC 721 transfer functions)  
     - Rare badge awards (optional separate contract)  
   - Game runs, XP updates, and item changes are off chain.

3. **Batch Operations**  
   - Mint functions support multiple tokens per transaction.  
   - Admin operations, such as team reserve mints, use batch functions to minimize gas use.

4. **Event Driven Analytics**  
   - Use contract events for off chain indexing.  
   - Avoid unnecessary on chain counters if the needed data can be derived from events.

5. **No Per Run On Chain Calls**  
   - Gameplay does not require on chain calls per node or per run for MVP.  
   - Ownership verification uses off chain signature checks and read only calls.

---

## 3. Component Architecture

### 3.1 Logical Components

1. **Neon Archivists NFT Contract (ERC 721A)**  
   - Lives on Base.  
   - Handles minting, ownership, metadata URI, and core events.

2. **Badges Contract (ERC 1155, optional, Phase 2)**  
   - Also on Base.  
   - Used for achievements, seasonal relics, or special rewards.

3. **Game Backend (Archive Runs Service)**  
   - Stateless API plus database that stores player profiles, runs, XP, and items.  
   - Verifies ownership of NFTs via signature and chain reads.  
   - Generates and resolves runs.

4. **Frontend Web Client**  
   - Single page application (SPA) built in React or Vue.  
   - Connects to wallet, reads contract state, and communicates with the backend.

5. **Infrastructure and Tooling**  
   - Node provider for Base (RPC access).  
   - Database and application hosting for backend.  
   - Monitoring, logging, and CI/CD pipelines.

### 3.2 Architecture Diagram

```mermaid
flowchart LR
    subgraph Chain[Base Network]
        NA[Neon Archivists ERC 721A]
        BG[Badges ERC 1155 (future)]
    end

    subgraph Backend[Archive Runs Backend]
        API[HTTP API]
        DB[(Database)]
    end

    User[Player Wallet + Browser] --> |mint, transfer, read| NA
    User --> |read badges| BG

    User --> |HTTPS| Frontend[Web Client]

    Frontend --> |JSON RPC| NA
    Frontend --> |HTTPS| API
    API --> |RPC reads| NA
    API --> DB

    Admin[Team Wallet] --> |admin calls| NA
    Admin --> |admin badge mints| BG
````

---

## 4. Technology Stack

### 4.1 Smart Contracts

* Language: Solidity
* Standards:

  * ERC 721A for main collection
  * ERC 1155 for badges (future)
* Libraries:

  * OpenZeppelin (access control, security patterns, standard interfaces)
  * ERC 721A reference implementation

Development tooling:

* Hardhat or Foundry for compilation, testing, and deployment
* Ethers.js or Viem for scripting and integration

### 4.2 Backend

* Language: TypeScript or Python (FastAPI or Node with Express or Nest)
* Database: PostgreSQL or SQLite to start
* Authentication: Wallet signatures (EIP 191 or EIP 712 based messages)
* Node provider: Any Base compatible provider (Alch, Infura, etc) or self hosted node

### 4.3 Frontend

* Framework: React with Vite (or Next.js)
* Wallet connection:

  * wagmi plus connector kit or similar library
* Styling:

  * Tailwind CSS or equivalent utility first CSS framework

---

## 5. Smart Contracts Design

### 5.1 NeonArchivists Contract

**Purpose**
Primary NFT contract that defines the collection.

**Key properties**

* Name: `Neon Archivists`
* Symbol: `NARCH`
* Max supply: `7777`
* Mint price: configurable in contract
* Beneficiary address: withdrawal address for mint funds
* Base URI: configurable by contract owner

**Core functions**

* `constructor(...)`

  * Sets max supply, owner, initial mint price, and base URI.

* `publicMint(uint256 quantity)`

  * Requires public mint to be active.
  * Enforces `quantity > 0`.
  * Enforces `totalSupply() + quantity <= maxSupply`.
  * Enforces `msg.value == mintPrice * quantity`.
  * Enforces per wallet mint limit for public sale.

* `allowlistMint(uint256 quantity, bytes32[] proof)` or signature based equivalent

  * Requires allowlist mint to be active.
  * Verifies merkle proof or signature.
  * Enforces individual caps for allowlisted address.

* `reserveMint(address to, uint256 quantity)`

  * Only callable by owner.
  * Used for team allocation and partnerships.

* `setBaseURI(string memory newBaseURI)`

  * Only owner.
  * Updates the base URI that tokenURI uses.

* `setMintPrice(uint256 newPrice)`

  * Only owner.

* `togglePublicMint()` and `toggleAllowlistMint()`

  * Only owner.

* `withdraw(address payable to)`

  * Only owner.
  * Transfers contract balance to the provided address.

**Gas and efficiency notes**

* Inherit from ERC 721A.
* Use `msg.sender` checks and strict require statements.
* Avoid storing per token extra data that can be derived from metadata or events.
* Use events for mint and configuration changes.

### 5.2 Badges Contract (Phase 2)

Optional contract for achievements.

**Key points**

* ERC 1155 to support multiple badge types.
* Mintable only by an admin role or a backend signer that is controlled by multisig or access manager.
* Used sparingly to avoid unnecessary on chain writes.

---

## 6. Game Backend Design

### 6.1 Responsibilities

* Verify player identity based on wallet signatures.
* Verify NFT ownership for selected `tokenId`.
* Generate and resolve Archive Runs.
* Track XP, levels, items, and achievements in an off chain profile store.
* Provide APIs to the frontend for gameplay and progression.

### 6.2 Ownership Verification Flow

1. Frontend asks player to sign a message (login message that includes nonce and expiry).
2. Frontend sends signed message and address to backend.
3. Backend recovers address from signature.
4. Backend uses Base RPC to:

   * Confirm that the given `tokenId` is held by the recovered address using `ownerOf`.
5. If check passes, backend starts or continues a run for that player and token.

This approach avoids private keys on the backend and does not require on chain writes for each action.

### 6.3 Data Model

Tables (example for PostgreSQL):

* `players`

  * `id` (uuid)
  * `wallet_address` (unique)
  * `created_at`
  * `last_seen_at`

* `archivist_profiles`

  * `id` (uuid)
  * `wallet_address`
  * `token_id`
  * `level`
  * `xp`
  * `created_at`
  * `updated_at`

* `runs`

  * `id` (uuid)
  * `wallet_address`
  * `token_id`
  * `seed`
  * `outcome` (success, failure, partial)
  * `score`
  * `duration_seconds`
  * `started_at`
  * `ended_at`

* `items`

  * `id` (uuid)
  * `wallet_address`
  * `item_type`
  * `quantity`
  * `metadata_json`
  * `created_at`

Additional tables can be added for badges, narrative flags, and seasonal data.

### 6.4 Core APIs

All endpoints assume HTTPS and JSON.

* `POST /auth/login`

  * Input: `address`, `signature`, `nonce`.
  * Output: session token or short lived JWT.
  * Logic: verify signature and nonce, upsert player record.

* `GET /profile`

  * Input: session token.
  * Output: player profile, archivist profiles, items, recent runs.

* `POST /runs/start`

  * Input: session token, `tokenId`.
  * Logic:

    * Verify ownership.
    * Create run record with seed.
    * Generate first node.
  * Output: `runId`, first node.

* `POST /runs/choice`

  * Input: session token, `runId`, `choiceId`.
  * Logic:

    * Validate run and choice.
    * Transition to next node or final summary.
    * Update XP, items, and archivist profile if run ends.
  * Output: next node or summary payload.

* `GET /runs/:runId`

  * Input: session token.
  * Output: run state and summary.

---

## 7. Data Flow

### 7.1 Mint and Onboarding

1. User goes to mint page.
2. Frontend connects wallet and checks chain.
3. User chooses quantity and signs transaction to Base.
4. NeonArchivists contract mints tokens and emits events.
5. Frontend reloads and queries `balanceOf` and `tokenOfOwner` mapping (via indexer or direct RPC).
6. New Archivists appear in the Play interface.
7. On first visit to Play, frontend prompts login signature for backend.

### 7.2 Run Lifecycle

1. User selects an Archivist and clicks Play.
2. Frontend calls `POST /runs/start` with `tokenId`.
3. Backend verifies ownership and creates run.
4. Backend returns initial node data.
5. User makes choices; frontend calls `POST /runs/choice` repeatedly.
6. When run ends, backend updates XP and level, and stores result.
7. Frontend refreshes profile view to show updated levels and items.

---

## 8. Security Architecture

### 8.1 Contract Security

* Use OpenZeppelin libraries for standard features and guards.
* Apply access control patterns for admin functions.
* Keep owner role behind multisig where feasible.
* Restrict admin functions to configuration, not arbitrary state changes.
* Comprehensive unit tests and integration tests before deployment.
* Optional third party audit for mainnet contracts.

### 8.2 Backend Security

* No private keys stored or used.
* All actions require verified session tokens created from wallet signatures.
* Signed messages include a nonce and expiry to prevent replay.
* Rate limiting on gameplay endpoints to reduce abuse.
* Secure handling of environment variables and secrets.

### 8.3 Frontend Security

* Never expose private keys or sensitive secrets.
* Use trusted wallet providers and libraries.
* Sanitize all data displayed in the client.
* Implement basic anti phishing guidance in the UI.

---

## 9. Infrastructure

### 9.1 Environments

* **Local development**

  * Local Hardhat or Foundry node.
  * Local backend and frontend.

* **Staging**

  * Contracts on Base testnet.
  * Backend and frontend in staging environment.
  * Used for QA and playtests.

* **Production**

  * Contracts on Base mainnet.
  * Backend and frontend in production.

### 9.2 Observability

* Logging for backend API and database access.
* Metrics for:

  * Runs per day
  * Errors per endpoint
  * Latency for key routes
* Alerts for:

  * High error rates
  * Unusual volume
  * RPC failures

---

## 10. Design Decisions and ADRs

Summary of key architecture decisions:

1. **Use Ethereum Layer 2 (Base) instead of Ethereum mainnet**

   * To reduce gas cost for users and keep mint accessible.

2. **Use ERC 721A for the main collection**

   * To minimize gas per token during batch mint.

3. **Keep gameplay logic off chain**

   * To allow quick iteration, faster runs, and no per action gas fees.

4. **Use optional ERC 1155 badges contract for rare achievements**

   * To keep the main contract lean and use on chain rewards only when they matter.

5. **Use signature based authentication and ownership checks**

   * To avoid any custody of private keys and limit on chain writes.

Each decision can be expanded into individual ADR files if the project grows and more detail is required.

---

## 11. Development Guidelines

* Keep contracts small and focused. Move complex gameplay to backend services.
* Treat the NFT contract as a stable surface that should not change frequently.
* Use feature flags and configuration in the backend to tune gameplay without redeployment.
* Write exhaustive tests for mint logic, supply caps, and allowlist controls.
* Use migrations and database versioning for profile and run data.
* Document all breaking changes and keep `Version` in this file updated.
