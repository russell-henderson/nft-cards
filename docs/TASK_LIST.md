```markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# TASK_LIST.md  
Neon Archivists: Archive Runs

Purpose:  
Give Cursor a clear, implementation ready task outline so it can generate a structured `TODO.md` for the full project (contracts, backend, frontend, content, and ops) based on:

- `PRD.md`  
- `ARCHITECTURE.md`  
- `BACKEND_API.md`  
- `GAME_DESIGN.md`  
- `CONTENT_GUIDE.md`  

Cursor should convert these tasks into a checklist style `TODO.md`, grouped by subsystem and phase.

---

## 1. Repo and Project Scaffolding

1.1 Root structure

- Define root folder layout that matches the documents  
  - `contracts/` for Solidity  
  - `backend/` for Archive Runs API  
  - `frontend/` for web client  
  - `content/` for node and encounter data  
  - `docs/` for design documents (including the existing five files)  
  - `scripts/` for deployment and maintenance scripts  
- Add a root `README.md` that links to PRD, architecture, backend API, game design, and content guide

1.2 Tooling and config

- Set up monorepo tooling if needed (for example pnpm workspaces or just simple package separation)  
- Add basic shared configuration  
  - `.editorconfig`  
  - `.gitignore`  
  - `LICENSE`  
- Add CI skeleton  
  - Lint and test jobs for contracts  
  - Lint and test jobs for backend and frontend

Cursor: create TODO entries for each folder and configuration item, with a short description of what must exist inside each.

---

## 2. Contracts Implementation (Base L2, low gas focus)

2.1 Contract setup

- Initialize Hardhat or Foundry in `contracts/`  
- Configure network settings for:
  - Local node  
  - Base Sepolia testnet  
  - Base mainnet  

2.2 NeonArchivists ERC 721A contract

- Implement `NeonArchivists.sol` based on `ARCHITECTURE.md`:
  - Use ERC 721A  
  - Fixed `maxSupply = 7777`  
  - Configurable `mintPrice`  
  - Public mint and allowlist mint logic  
  - Reserve mint for team and partners  
  - Base URI setter and view logic  
  - Withdraw function that sends funds to a configurable payout address  
- Add events for minting and configuration changes

2.3 Allowlist implementation

- Choose merkle proof or signature based allowlist  
- Implement verification logic in the contract  
- Add helper scripts in `scripts/` to generate proof data

2.4 Tests

- Write unit tests for:
  - Mint limits and max supply  
  - Public mint constraints  
  - Allowlist mint constraints  
  - Reserve mint  
  - Base URI behavior  
  - Withdraw logic  
- Add gas snapshots or estimates for key mint functions to verify low gas usage

2.5 Optional Badges ERC 1155 contract (Phase 2)

- Stub a `Badges.sol` contract that matches the architecture description  
- Add basic test coverage but mark tasks as Phase 2 in TODO

Cursor: mirror these into TODO checklist sections `[contracts]` with priority markers, separating MVP tasks from Phase 2 tasks.

---

## 3. Backend Implementation (Archive Runs API)

3.1 Backend scaffold

- Initialize backend project in `backend/`  
  - Choose stack (TypeScript Node or Python FastAPI)  
  - Set up basic project layout and dependency management  
- Implement environment configuration
  - Node provider URL for Base  
  - Contract address and ABI for NeonArchivists  
  - Database URL  
  - Secret keys for JWT or session tokens

3.2 Database schema

- Implement tables described in `BACKEND_API.md`:
  - `players`  
  - `archivist_profiles`  
  - `runs`  
  - `items`  
- Add migration scripts or ORM models

3.3 Auth and ownership verification

- Implement `/auth/nonce` and `/auth/login` endpoints
  - Nonce generation  
  - Signature verification  
  - Token issuing  
- Implement helper to verify Archivist ownership on Base
  - Direct `ownerOf` call or indexer abstraction  
  - Caching strategy for owned tokens

3.4 Profile endpoints

- Implement `GET /profile` to return player, archivists, recent runs, and items  
- Implement `GET /archivists/{tokenId}` to return detailed data for a single Archivist

3.5 Runs endpoints and core logic

- Implement `POST /runs/start`:
  - Verify ownership  
  - Initialize run record with seed  
  - Generate first node using `GAME_DESIGN.md` rules  
- Implement `POST /runs/choice`:
  - Validate run state and choice  
  - Perform stat checks and apply random roll formula  
  - Determine outcome (success, partial, failure)  
  - Generate next node or summary  
  - Award XP and items on completion  
  - Update `archivist_profiles` and `players`  
- Implement `GET /runs/{runId}` with optional node history

3.6 Items and inventory

- Implement `GET /items`  
- Optionally implement `POST /items/equip` for equipping items  
- Build internal item generation helper that uses rarity rules and node tags

3.7 Admin and maintenance endpoints

- Implement minimal admin endpoints (for dev or ops only):
  - Force complete run  
  - Award item to a player  
- Protect with separate admin auth mechanism

3.8 Backend tests

- Unit tests for:
  - Auth flow  
  - Ownership check helper  
  - Stat check math  
- Integration tests for:
  - Start run and basic run path  
  - XP and level updates  
  - Item drops

Cursor: create `[backend]` section in TODO with endpoints grouped by auth, profile, runs, items, and admin, each with implementation and test tasks.

---

## 4. Frontend Implementation (Web Client)

4.1 Frontend scaffold

- Initialize React plus Vite app in `frontend/`  
- Set up routing:
  - `"/"` Home  
  - `"/mint"` Mint  
  - `"/play"` Play  
  - `"/profile"` Profile  

4.2 Wallet and chain integration

- Integrate wallet connection (for example wagmi)  
- Configure Base chain and testnet  
- Implement network status indicator and chain switch prompts  
- Add helper to read contract state:
  - Remaining supply  
  - Mint price  
  - Mint phase status  

4.3 Mint page

- Implement UI that matches `PRD.md`:
  - Collection summary and supply  
  - Mint price, per wallet and per transaction limits  
  - Allowlist and public mint flows  
- Wire mint button to NeonArchivists contract on Base  
- Show transaction status and error messages

4.4 Auth and profile integration

- Hook frontend to backend `/auth/nonce` and `/auth/login`  
- Store and refresh access tokens  
- Implement profile view:
  - Player level and XP  
  - Grid of Archivists with levels and key stats  
  - Recent runs  
  - Items

4.5 Play interface

- Archivist selection screen:
  - Show NFTs owned by wallet with level and primary stats  
- Run UI:
  - Display current node title, description, and tags  
  - Render choices as buttons with difficulty hints  
  - Show stat checks and results after choice  
  - Show run summary at end with XP, level up, and items earned

4.6 Demo flow

- Implement a separate Demo Run mode that:
  - Does not require wallet connection  
  - Uses a predefined Archivist and seed  
  - Calls specific backend mode or uses local stub in early phases  
- At end of demo, show prompts to mint or connect a wallet

4.7 UX and styling

- Implement shared layout, typography, and colors aligned with the Neon Archivists style  
- Ensure responsive layout for desktop and mobile  
- Add basic accessibility support:
  - Keyboard navigation  
  - Sufficient color contrast

4.8 Frontend tests

- Component level tests for key screens (Mint, Play, Profile)  
- Integration tests for:
  - Wallet connect and mint happy path  
  - Login and profile fetch  
  - Start run and take a few choices path

Cursor: create `[frontend]` section in TODO with tasks grouped by pages and features, referencing backend endpoints where needed.

---

## 5. Content System and Initial Node Set

5.1 Content data format

- Define JSON schema or TypeScript types for nodes and choice result text based on `CONTENT_GUIDE.md` and `BACKEND_API.md`  
- Decide where content lives:
  - `content/nodes/` folder with multiple JSON files  
  - Optional index or manifest file

5.2 Content loading

- Implement backend loader that:
  - Loads node definitions at startup  
  - Validates them against schema  
  - Indexes by `node_id` and tags  

5.3 Node generation logic

- Implement run generator that:
  - Uses `GAME_DESIGN.md` rules for structure and node types  
  - Draws nodes from content pool by tags and difficulty  
  - Takes Archivist traits and stats into account  

5.4 Season 1 starting content

- Define a minimal first content set:
  - At least 3 intro nodes  
  - At least 10 challenge nodes  
  - At least 5 hazard or puzzle nodes  
  - At least 3 social nodes  
  - At least 2 boss nodes  
- Ensure each node:
  - Has valid tags  
  - Has 2 to 3 choices  
  - Has result text for success, partial success, and failure for each choice

5.5 Content validation tools

- Optional script to:
  - Scan `content/` for missing fields  
  - Check that each node references valid tags and difficulties  
  - Report unused or unreachable nodes

Cursor: create `[content]` section in TODO that includes schema definition, loader, generator, and a checklist of minimum node counts per type.

---

## 6. Game Balance and Telemetry

6.1 Telemetry hooks

- Implement backend logging for:
  - Run start and completion  
  - Node types and outcomes  
  - Stat values used in checks  
- Store aggregated metrics in database or export to a log sink

6.2 Metrics and dashboards

- Plan queries or simple dashboards:
  - Run success rate by level range  
  - Node success rate by stat and difficulty  
  - Item drop frequencies  
- Optional CLI or admin views to inspect balance data

6.3 Tuning pipeline

- Ensure environment configuration can adjust:
  - Difficulty numbers  
  - XP values  
  - Level thresholds  
- Document how to change balance without breaking existing runs

Cursor: add `[balance]` section in TODO for telemetry, reporting, and tuning tasks, clearly tagged as Phase 1.5 or Post MVP as needed.

---

## 7. DevOps and Deployment

7.1 Environments

- Define configuration for:
  - Local development  
  - Staging (Base testnet, staging backend, staging frontend)  
  - Production (Base mainnet)  

7.2 Deployment scripts

- Add scripts for:
  - Deploying NeonArchivists contract to Base testnet and mainnet  
  - Verifying contracts on explorer  
  - Seeding initial database for staging  

7.3 Monitoring and alerts

- Set up basic monitoring for backend:
  - Uptime  
  - Error rates  
  - Run volume  
- Add simple alerting rules

Cursor: add `[devops]` section in TODO with clear deployment and monitoring tasks, grouping testnet setup before mainnet.

---

## 8. Documentation and Maintenance

8.1 Docs integration

- Update or create:
  - `README.md` overview with links to all design docs  
  - Short developer onboarding guide describing how to:
    - Run contracts tests  
    - Run backend locally  
    - Run frontend locally  

8.2 Keep docs in sync

- Add TODO items to:
  - Update `ARCHITECTURE.md` once contract and infra details are final  
  - Update `BACKEND_API.md` if endpoint shapes change  
  - Update `GAME_DESIGN.md` if stat formulas or XP curves change  
  - Update `CONTENT_GUIDE.md` if node model changes

8.3 Versioning

- Add a simple version note in `README.md` or `docs/` that records major milestones  

Cursor: create `[docs]` section in TODO that lists specific document updates and an onboarding doc task.

---

## 9. Instructions to Cursor for TODO.md

When generating `TODO.md`, Cursor should:

- Group tasks by labels:
  - `[contracts]`  
  - `[backend]`  
  - `[frontend]`  
  - `[content]`  
  - `[balance]`  
  - `[devops]`  
  - `[docs]`  
- Within each group, order tasks into:
  - `Phase 0` prototype  
  - `Phase 1` MVP launch  
  - `Phase 2` post launch and Season 1 extensions  
- Use checklist items like `- [ ]` with concise, actionable descriptions  
- Reference the relevant design document in parentheses when helpful  
  - For example: `(see GAME_DESIGN.md stats section)`  

The `TODO.md` should be readable on its own, while this `TASK_LIST.md` remains the higher level planning reference.
```
