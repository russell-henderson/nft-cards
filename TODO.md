# TODO

Implementation checklist for Neon Archivists: Archive Runs project.  
Tasks are organized by subsystem.  
Reference design documents using @ notation (for example @PRD.md, @ARCHITECTURE.md, @GAME_DESIGN.md).

---

## [contracts]

### Phase 0 - Prototype

- [x] Initialize Hardhat or Foundry project in `contracts/` directory  
- [x] Configure network settings for local node, Base Sepolia testnet, and Base mainnet (see @ARCHITECTURE.md section 2.1)  
- [x] Set up OpenZeppelin and ERC-721A dependencies  
- [x] Create basic project structure with test directories  

### Phase 1 - MVP Launch

- [x] Implement `NeonArchivists.sol` ERC-721A contract with (see @ARCHITECTURE.md section 5.1, @PRD.md section 5.1.1):  
  - Fixed `maxSupply = 7777`  
  - Configurable `mintPrice` and owner controls  
  - `publicMint(uint256 quantity)` with per-wallet limits  
  - `allowlistMint(uint256 quantity, bytes32[] proof)` with merkle proof verification  
  - `reserveMint(address to, uint256 quantity)` for team allocation  
  - `setBaseURI(string memory)` and `setMintPrice(uint256)` owner functions  
  - `togglePublicMint()` and `toggleAllowlistMint()` owner functions  
  - `withdraw(address payable to)` function  
  - Events for minting and configuration changes  
- [x] Implement allowlist verification logic (merkle proof approach)  
- [x] Add helper scripts in `contracts/scripts/` to generate merkle proofs for allowlist  
- [x] Write comprehensive unit tests for:  
  - Mint limits and max supply enforcement  
  - Public mint constraints and per-wallet limits  
  - Allowlist mint constraints and individual caps  
  - Reserve mint authorization  
  - Base URI getter behavior  
  - Withdraw function security  
- [x] Add gas snapshots or estimates for key mint functions to verify low gas usage (target efficient batch minting, see @ARCHITECTURE.md section 2.3)  
- [x] Create deployment scripts for Base Sepolia testnet  
- [x] Create deployment scripts for Base mainnet  
- [x] Add contract verification scripts for Base explorer  
- [ ] Deploy to Base Sepolia testnet and verify contract  
- [ ] Deploy to Base mainnet and verify contract  

### Phase 2 - Post Launch / Season 1

- [ ] Stub `Badges.sol` ERC-1155 contract matching @ARCHITECTURE.md section 5.2  
- [ ] Implement basic Badges contract with admin-restricted minting  
- [ ] Add test coverage for Badges contract  
- [ ] Deploy Badges contract to Base testnet for testing  

---

## [backend]

### Phase 0 - Prototype

- [x] Initialize backend project in `backend/` directory (TypeScript/Node with Express)  
- [x] Set up basic project layout and dependency management  
- [x] Create database schema stub (PostgreSQL with Prisma)  
- [x] Implement basic HTTP server with health check endpoint  
- [x] Set up environment configuration structure  

### Phase 1 - MVP Launch

- [x] Implement environment configuration for (see @ARCHITECTURE.md section 4.2):  
  - Base node provider URL (RPC endpoint)  
  - NeonArchivists contract address and ABI  
  - Database connection URL  
  - JWT secret keys or session token secrets  
- [x] Implement database schema with migrations for (see @BACKEND_API.md section 4):  
  - `players` table (id, wallet_address, created_at, last_seen_at)  
  - `archivist_profiles` table (id, wallet_address, token_id, level, xp, created_at, updated_at)  
  - `runs` table (id, wallet_address, token_id, seed, outcome, score, duration_seconds, started_at, ended_at)  
  - `items` table (id, wallet_address, item_type, quantity, metadata_json, created_at)  
- [x] Implement ownership verification helper (see @ARCHITECTURE.md section 6.2):  
  - Direct `ownerOf` call via Base RPC provider  
  - Caching strategy for owned tokens to reduce RPC calls  
  - Reconciliation logic to handle transfers  
- [x] Implement `POST /auth/nonce` endpoint (see @BACKEND_API.md section 3.1):  
  - Generate unique nonce per address  
  - Store nonce with expiry time  
  - Return message string for signing  
- [x] Implement `POST /auth/login` endpoint (see @BACKEND_API.md section 3.2):  
  - Verify signature against address and nonce  
  - Issue JWT or session token  
  - Upsert player record  
- [x] Implement `GET /profile` endpoint (see @BACKEND_API.md section 4.1):  
  - Return player data, archivist profiles, recent runs, and items  
  - Cache archivist ownership data  
- [x] Implement `GET /archivists/{tokenId}` endpoint (see @BACKEND_API.md section 4.2):  
  - Return detailed Archivist data with stats, traits, equipped items  
  - Verify ownership before returning  
- [x] Implement stat calculation helper based on @GAME_DESIGN.md section 3.2:  
  - Base stat formula from Order, Role, Origin Layer traits  
  - Clamp stats to valid ranges (Focus, Resolve, Glitch Control 6 to 18, Link Capacity 1 to 4)  
- [x] Implement `POST /runs/start` endpoint (see @BACKEND_API.md section 5.2):  
  - Verify ownership of `tokenId`  
  - Check for active run conflicts  
  - Generate random seed and store in `runs` table  
  - Generate first node using run generator  
  - Return `runId` and initial node  
- [x] Implement run generator logic (see @GAME_DESIGN.md section 4, @CONTENT_GUIDE.md):  
  - Load node content from `content/` directory  
  - Select nodes based on Archivist traits, tags, and difficulty  
  - Ensure first node is always story type  
  - Balance node types across run (5 to 8 nodes total)  
- [x] Implement stat check resolution (see @GAME_DESIGN.md section 5.2):  
  - d20 roll plus stat value vs difficulty  
  - Determine success, partial success, or failure outcomes  
  - Support single and parallel stat checks  
- [x] Complete `POST /runs/choice` endpoint in `backend/src/routes/runs.ts` (see @BACKEND_API.md section 5.3):  
  - Store current node index and node history in run state  
  - Validate run state and choice validity for current node  
  - Resolve stat checks using deterministic seed from run  
  - Select result narration from choice results (success/partial_success/failure)  
  - Generate next node from pre-generated run sequence or create on-demand  
  - Track nodes visited and update run state in database  
  - On run completion: calculate XP, update levels, award items, persist summary with full node history  
  - Return node_result with stat_checks and narration, plus next_node or summary  
- [x] Implement run expiry handling in `backend/src/routes/runs.ts`:  
  - Add expiry timestamp to runs table (e.g., 30 minutes from start)  
  - Check expiry in `/runs/choice` and return `RUN_EXPIRED` error  
  - Add cleanup job or endpoint to mark expired runs as abandoned  
- [x] Implement trait fetching from metadata/IPFS in `backend/src/services/traitFetcher.ts`:  
  - Fetch Archivist metadata from IPFS/Arweave using tokenURI  
  - Parse traits (Order, Role, Origin Layer, Primary Artifact, Glitch Level, Alignment)  
  - Cache traits in database or memory to avoid repeated fetches  
  - Use fetched traits in stat calculation and run generation  
- [x] Implement item generation helper in `backend/src/services/itemGenerator.ts` (see @GAME_DESIGN.md section 7):  
  - Rarity-based drop logic (common, uncommon, rare, epic, legendary)  
  - Node tag and outcome-based item selection  
  - Award items on run completion based on score and outcome  
  - Store items in database with metadata  
- [x] Implement XP calculation (see @GAME_DESIGN.md section 6.1):  
  - Base XP formula: `10 * nodes_visited` plus success bonuses plus risk bonuses  
  - Apply difficulty multiplier  
- [x] Implement level system (see @GAME_DESIGN.md section 6.2):  
  - Level curve: 0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200 XP  
  - Level up detection and perk application  
- [x] Implement `GET /runs/{runId}` endpoint (see @BACKEND_API.md section 5.4):  
  - Return run state and summary  
  - Optional node history via query parameter  
- [x] Implement `GET /items` endpoint (see @BACKEND_API.md section 6.1):  
  - Return all items owned by authenticated player  
- [x] Implement content loader (see @CONTENT_GUIDE.md, @BACKEND_API.md section 5.1):  
  - Load node JSON files from `content/nodes/` directory  
  - Validate nodes against schema  
  - Index nodes by `node_id` and tags  
- [x] Implement content validation script in `backend/scripts/validate-content.ts` (see @CONTENT_GUIDE.md):  
  - Scan `content/` for missing fields  
  - Check valid tags and difficulties  
  - Report unused or unreachable nodes  
- [x] Add basic error handling and standard error response format (see @BACKEND_API.md section 2.4)  
- [x] Add rate limiting to gameplay endpoints in `backend/src/middleware/rateLimit.ts`:  
  - Limit `/runs/start` and `/runs/choice` to prevent abuse  
  - Return `429 Too Many Requests` with `Retry-After` header  
- [ ] Write unit tests in `backend/test/` for:  
  - Auth flow (nonce generation, signature verification, token issuing)  
  - Ownership check helper  
  - Stat check math and outcome determination  
  - XP and level calculation  
  - Item generation logic  
- [ ] Write integration tests in `backend/test/integration/` for:  
  - Start run and basic run progression through multiple nodes  
  - XP and level updates on run completion  
  - Item drops and inventory  
  - Run expiry and cleanup  
- [ ] Implement minimal admin endpoints in `backend/src/routes/admin.ts` (protected by admin auth):  
  - `POST /admin/runs/{runId}/force-complete` for stuck runs  
  - `POST /admin/items/award` for special item awards  

### Phase 2 - Post Launch / Season 1

- [ ] Implement `POST /items/equip` endpoint (see @BACKEND_API.md section 6.2) if not in MVP  
- [ ] Add telemetry logging for run analytics (see @TASK_LIST.md section 6.1)  
- [ ] Implement basic metrics aggregation for balance tuning  

---

## [frontend]

### Phase 0 - Prototype

- [x] Initialize React plus Vite app in `frontend/` directory  
- [x] Set up basic routing structure  
- [x] Create placeholder pages for Home, Mint, Play, Profile  

### Phase 1 - MVP Launch

- [x] Set up routing with React Router:  
  - `/` Home page  
  - `/mint` Mint page  
  - `/play` Play page  
  - `/profile` Profile page  
- [x] Integrate wallet connection (wagmi plus RainbowKit):  
  - Configure Base chain and Base Sepolia testnet  
  - Implement wallet connect and disconnect flow  
  - Add network status indicator  
  - Add chain switch prompts for wrong network  
- [x] Implement contract state reading helpers in `frontend/src/hooks/useContract.ts` (see @ARCHITECTURE.md section 5.1):  
  - Read remaining supply from NeonArchivists contract  
  - Read mint price  
  - Read mint phase status (public and allowlist enabled flags)  
  - Read owned token IDs for connected wallet  
- [x] Implement Mint page UI in `frontend/src/pages/Mint.tsx` (see @PRD.md section 5.1.2):  
  - Display collection summary, supply, and price using contract state hooks  
  - Show network status and switch prompts using wagmi  
  - Allowlist and public mint phase indicators  
  - Quantity selector with per-wallet and per-transaction limits  
  - Mint button wired to NeonArchivists contract with transaction status  
  - Transaction status display (pending, success, error)  
  - Error messages for wrong network, insufficient funds, supply limits  
  - Post-mint redirect to Play page showing owned Archivists  
- [x] Implement auth flow integration in `frontend/src/services/auth.ts` (see @BACKEND_API.md section 3):  
  - Call `POST /auth/nonce` to get nonce  
  - Request wallet signature for login message using wagmi  
  - Call `POST /auth/login` with signature  
  - Store and refresh access tokens in localStorage or memory  
  - Handle token expiry and re-authentication  
  - Create React context or hook for auth state  
- [x] Implement Profile page in `frontend/src/pages/Profile.tsx` (see @PRD.md section 5.1.4):  
  - Display player level and XP  
  - Grid of owned Archivists with levels and key stats  
  - Recent runs list with outcomes  
  - Items inventory display  
  - Call `GET /profile` endpoint with auth token  
  - Handle loading and error states  
- [x] Implement Archivist detail view in `frontend/src/components/ArchivistDetail.tsx`:  
  - Show full stats (Focus, Resolve, Glitch Control, Link Capacity)  
  - Display traits (Order, Role, Origin Layer, etc.)  
  - Show equipped items  
  - Recent runs for this Archivist  
  - Call `GET /archivists/{tokenId}` endpoint  
- [x] Implement Play page Archivist selection in `frontend/src/pages/Play.tsx`:  
  - Display all Archivists owned by wallet using contract state  
  - Show level and primary stats for each  
  - Allow selection of Archivist to use for run  
  - Provide Start Run button that calls `/runs/start`  
  - Handle case where no Archivists are owned  
- [x] Implement Run UI in `frontend/src/components/RunInterface.tsx` (see @PRD.md section 5.1.3, @GAME_DESIGN.md section 4 and 5):  
  - Display current node title, description, and tags  
  - Render choices as buttons with difficulty hints  
  - Show stat check results after choice submission  
  - Display narration text for outcomes  
  - Show run summary at end with:  
    - XP gained and level changes  
    - Items earned  
    - Score and outcome  
  - Call `POST /runs/start`, `POST /runs/choice`, and `GET /runs/{runId}` endpoints  
  - Handle loading states and errors  
  - Implement run state machine (selection → in_progress → completed)  
- [x] Implement Demo Run mode in `frontend/src/pages/Play.tsx` (see @PRD.md section 5.1.5):  
  - Demo option on Play page (no wallet required)  
  - Use predefined Archivist with fixed traits  
  - Call backend with `mode: "demo"` or use local stub initially  
  - Show call-to-action after demo to mint or connect wallet  
- [x] Implement shared layout and styling in `frontend/src/components/Layout.tsx` and `frontend/src/index.css`:  
  - Typography and color scheme aligned with Neon Archivists style  
  - Responsive layout for desktop and mobile  
  - Basic accessibility:  
    - Keyboard navigation support  
    - Sufficient color contrast  
- [ ] Write component tests in `frontend/src/__tests__/` for:  
  - Mint page UI and state handling  
  - Profile page data display  
  - Run UI node rendering and choice selection  
- [ ] Write integration tests in `frontend/src/__tests__/integration/` for:  
  - Wallet connect and mint happy path  
  - Auth login and profile fetch  
  - Start run and take a few choices path  

### Phase 2 - Post Launch / Season 1

- [ ] Add leaderboard display if implemented in backend  
- [ ] Add achievement and badge display  
- [ ] Enhance run UI with animations and polish  

---

## [content]

### Phase 0 - Prototype

- [x] Define JSON schema or TypeScript types for nodes based on @CONTENT_GUIDE.md and @BACKEND_API.md section 5.1  
- [x] Create `content/nodes/` directory structure  
- [x] Create sample node files for testing  

### Phase 1 - MVP Launch

- [x] Finalize node JSON schema:  
  - Required fields: node_id, type, title, description, encounter_tags, choices  
  - Choice structure: choice_id, label, requires_stats, requires_items, hints  
  - Result text structure: success, partial_success, failure narration per choice  
- [ ] Create content manifest or index file (optional)  
- [x] Author Season 1 minimum content set in `content/nodes/` (see @CONTENT_GUIDE.md sections 4 and 8):  
  - [x] At least 2 more intro or story nodes (currently have 1: intro-1.json)  
  - [x] At least 9 more challenge nodes (currently have 1: challenge-1.json)  
  - [x] At least 5 hazard or puzzle nodes (currently have 0)  
  - [x] At least 3 social nodes (currently have 0)  
  - [x] At least 1 more boss node (currently have 1: boss-1.json)  
- [x] Ensure each node has:  
  - Valid tags (see @CONTENT_GUIDE.md section 5)  
  - Two to three choices per node  
  - Result text for success, partial success, and failure for each choice  
  - Appropriate difficulty hints  
- [x] Run content validation script as part of content authoring workflow  

### Phase 2 - Post Launch / Season 1

- [ ] Expand content library with additional nodes  
- [ ] Add seasonal event nodes  
- [ ] Create content update workflow  

---

## [balance]

### Phase 1 - MVP Launch

- [ ] Implement basic telemetry hooks in `backend/src/services/telemetry.ts` (see @GAME_DESIGN.md section 8):  
  - Log run start and completion events  
  - Log node types and outcomes  
  - Log stat values used in checks  
- [ ] Store aggregated metrics in database or log sink  

### Phase 2 - Post Launch / Season 1

- [ ] Create metrics queries or simple dashboards:  
  - Run success rate by level range  
  - Node success rate by stat and difficulty  
  - Item drop frequencies  
- [ ] Implement CLI or admin views to inspect balance data  
- [ ] Ensure environment configuration can adjust:  
  - Difficulty numbers  
  - XP values  
  - Level thresholds  
- [ ] Document how to change balance without breaking existing runs  

---

## [devops]

### Phase 0 - Prototype

- [x] Set up local development environment configuration  
- [x] Create `.env.example` files for contracts, backend, and frontend  

### Phase 1 - MVP Launch

- [ ] Define staging environment configuration in `scripts/deploy-staging.sh` (see @ARCHITECTURE.md section 9.1):  
  - Base Sepolia testnet contracts  
  - Staging backend and frontend URLs  
  - Staging database connection  
  - Environment variable templates  
- [ ] Define production environment configuration in `scripts/deploy-production.sh`:  
  - Base mainnet contracts  
  - Production backend and frontend URLs  
  - Production database connection  
  - Environment variable templates  
- [ ] Wire existing contract deploy and verify scripts into staging/production workflows  
- [ ] Implement `scripts/seed-staging-db.ts` for initial DB seeding  
- [ ] Set up basic monitoring for backend in `scripts/setup-monitoring.sh`:  
  - Uptime monitoring  
  - Error rate tracking  
  - Run volume metrics  
- [ ] Add simple alerting rules:  
  - High error rates  
  - Unusual volume spikes  
  - RPC provider failures  
- [ ] Set up CI pipeline in `.github/workflows/ci.yml`:  
  - Lint and test jobs for contracts  
  - Lint and test jobs for backend  
  - Lint and test jobs for frontend  
- [ ] Set up CD pipeline in `.github/workflows/deploy.yml`:  
  - Deploy backend to staging on merge to `develop`  
  - Deploy frontend to staging on merge to `develop`  
  - Deploy to production on tag/release  

### Phase 2 - Post Launch / Season 1

- [ ] Enhance monitoring with detailed dashboards  
- [ ] Set up automated backups for database  
- [ ] Create incident response playbook  

---

## [docs]

### Phase 0 - Prototype

- [x] Create root `README.md` with:  
  - Project overview linking to @PRD.md, @ARCHITECTURE.md, @BACKEND_API.md, @GAME_DESIGN.md, @CONTENT_GUIDE.md  
  - Quick start instructions  

### Phase 1 - MVP Launch

- [ ] Update `README.md` with:  
  - Developer onboarding guide  
  - Instructions to run contracts tests locally  
  - Instructions to run backend locally  
  - Instructions to run frontend locally  
  - Environment setup requirements  
- [ ] Document deployment process for contracts in `docs/DEPLOYMENT.md`  
- [ ] Document deployment process for backend and frontend in `docs/DEPLOYMENT.md`  
- [ ] Update @ARCHITECTURE.md if contract or infra details change  
- [ ] Update @BACKEND_API.md if endpoint shapes change during implementation  
- [ ] Update @GAME_DESIGN.md if stat formulas or XP curves change  
- [ ] Update @CONTENT_GUIDE.md if node model changes  

### Phase 2 - Post Launch / Season 1

- [ ] Add version notes in `README.md` or `docs/` for major milestones  
- [ ] Create user-facing documentation  
- [ ] Document API for partner integrations  

---

## Notes

- All tasks reference specific design documents using @ notation where relevant.  
- Gas efficiency is a priority for all contract tasks (see @ARCHITECTURE.md section 2.3).  
- Backend and frontend must share stat formulas and difficulty tiers (see @GAME_DESIGN.md section 10).  
- Content must follow tone and structure guidelines in @CONTENT_GUIDE.md.  
- MVP focuses on normal difficulty and standard mode only (see @BACKEND_API.md section 5.2, @PRD.md section 5.1.3).  

---

## Recommended Execution Order for MVP

1. **Backend gameplay completion**
   - Finish `POST /runs/choice` and run expiry handling
   - Implement item generation helper and trait fetcher
   - Add rate limiting

2. **Season 1 content**
   - Author the remaining nodes to hit the Season 1 minimum
   - Run the validation script until it passes cleanly

3. **Frontend core flows**
   - Contract hooks and Mint page
   - Auth service and Profile page
   - Play page Archivist selection and Run interface, including Demo Run

4. **Testing**
   - Backend unit tests for stat, XP, items, and run flow
   - Frontend component and integration tests
   - One end-to-end flow: mint → login → start run → complete run

5. **DevOps**
   - CI pipeline for all three subsystems
   - Staging deployment scripts and minimal monitoring
