---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Frontend Lead
---

# Neon Archivists Frontend Interaction Spec

Scope:  
Defines how the frontend behaves from a user perspective.  
Covers flows, states, events, and data exchanges for:

- Global AppShell
- Home
- Mint
- Auth and session
- Play (Archivist selection and Demo)
- RunInterface (full run state machine)
- Profile
- Error and loading patterns

Reference documents: @PRD.md, @ARCHITECTURE.md, @BACKEND_API.md, @GAME_DESIGN.md, @CONTENT_GUIDE.md, @TODO.md.

---

## 1. Global Assumptions

### 1.1 Tech baseline

- React + Vite SPA in `frontend/`
- Routing via React Router
- Wallet integration via wagmi + RainbowKit
- API calls through a shared HTTP client with auth token support

### 1.2 User identity and sessions

- User identity is the connected wallet address
- Backend auth uses `/auth/nonce` and `/auth/login`
- Frontend stores:
  - Access token (short lived) in memory, optional refresh in localStorage
  - Basic player state in a global store (React context or Zustand)

### 1.3 Core global states

The app has a few cross cutting states:

- Wallet:
  - `wallet_disconnected`
  - `wallet_connected_wrong_chain`
  - `wallet_connected_base`
- Auth:
  - `auth_unknown` (on first load)
  - `auth_anonymous` (no login or no wallet)
  - `auth_pending` (login in progress)
  - `auth_authenticated` (token valid)
- Network:
  - `network_idle`
  - `network_loading`
  - `network_error`

Global UI should reflect these through status chips and banners.

---

## 2. AppShell and Navigation

### 2.1 Structure

- Left vertical nav:
  - Icons for Home, Mint, Play, Profile
  - Active route highlighted with glow border
- Main content area:
  - Top bar:
    - App title or logo
    - Wallet connect status
    - Network chain indicator
  - Main panel:
    - Routed page content in a glass style card
- Optional right panel:
  - “Shard Feed” with flavor messages and short tips

### 2.2 AppShell state and events

On app mount:

1. Initialize wagmi / RainbowKit.
2. Check if a wallet is already connected.
3. If connected:
   - Read current chain.
   - If Base: set `wallet_connected_base`.
   - Else: set `wallet_connected_wrong_chain`.
4. Check for existing auth token:
   - If exists, attempt a lightweight `/profile` call.
   - If success: set `auth_authenticated` and cache player state.
   - If failure: clear token, set `auth_anonymous`.

Global events:

- `onWalletConnect`:
  - Update wallet state.
  - If no auth token, trigger optional auto login flow (see section 4).
- `onWalletDisconnect`:
  - Set `wallet_disconnected`.
  - Set `auth_anonymous`.
  - Clear auth token and cached player state.
- `onChainChanged`:
  - If Base: `wallet_connected_base`.
  - Else: `wallet_connected_wrong_chain`.

UI behavior:

- If `wallet_disconnected`:
  - Show “Connect Wallet” button in top bar.
- If `wallet_connected_wrong_chain`:
  - Show small banner: “Wrong shard. Switch to Base to run Archivists.” plus “Switch chain” action.
- If `auth_authenticated`:
  - Show truncated wallet address and a subtle player level chip.

---

## 3. Home Page Interaction

Route: `/`

### 3.1 Layout

- Hero section:
  - Tagline: “Archive Runs: Play with the memories of lost cities.”
  - Primary buttons:
    - “Enter Archive” -> route to `/play`
    - “Mint an Archivist” -> route to `/mint`
- Supporting section:
  - Three cards: “Recruit”, “Run”, “Evolve”
- Ambient:
  - Animated Archive logo or sigil
  - Flavor ticker at bottom (“Listening for lost channels”, etc.)

### 3.2 States and events

States:

- `home_idle`
- `home_hover_cta`
- `home_transitioning` (during navigation)

Events:

- `click_enter_archive`:
  - If `wallet_connected_base`: route `/play`.
  - Else: still route `/play`, the Play page will handle wallet gating.
- `click_mint_archivist`:
  - Route `/mint`.

Visual feedback:

- Hover on primary buttons:
  - Slight scale and glow.
- On click:
  - Brief press animation.
  - Route transition.

No backend calls on Home.

---

## 4. Auth and Session Flow

This supports Mint, Profile, and Play.

### 4.1 Login flow

Triggered when user:

- Enters Play or Profile and is not authenticated, or
- Clicks explicit “Sign in” control.

Flow:

1. Ensure wallet is connected and on Base.
   - If not, show RainbowKit connect sheet.
2. Call `POST /auth/nonce` with wallet address.
   - Show small inline “Preparing login message” indicator.
3. When nonce arrives:
   - Ask wallet to sign message.
4. On successful signature:
   - Call `POST /auth/login` with address and signature.
5. On success:
   - Store token.
   - Set `auth_authenticated`.
   - Fetch `/profile` to prime player state.

Error handling:

- If `/auth/nonce` fails:
  - Show “Could not contact Archive auth. Try again shortly.”
- If signing rejected:
  - Show “Signing cancelled. You can still run demo mode without login.”
- If `/auth/login` fails:
  - Show “Login failed. Check your connection and try again.”

UI patterns:

- Use a compact modal for login sequence inside Play and Profile.
- Always show a bypass option for Demo Run on Play.

---

## 5. Mint Page Interaction

Route: `/mint`

### 5.1 Layout

- Left panel:
  - Title “Recruit an Archivist”
  - Supply meter: progress bar plus numbers
  - Short lore line explaining Archivists
- Right panel:
  - Network status chip
  - Phase chip: “Allowlist” or “Public” or “Closed”
  - Price display and approximate gas
  - Quantity selector
  - Primary “Recruit” button
  - Error/feedback area

### 5.2 Data and initial load

On mount:

1. Check wallet and chain state.
2. Fetch static contract data by hooks:
   - Total supply and max supply
   - Current mint price
   - Flags for allowlist and public mint
3. Optionally fetch allowlist status for the wallet (if required).

Loading states:

- While fetching contract data:
  - Disable quantity selector and Recruit button.
  - Show skeleton or “Loading mint status” line.

If wallet disconnected:

- Show a single “Connect wallet to recruit” button.
- Hide the quantity selector and Recruit button.

If wrong chain:

- Show “Switch to Base” button and disable mint form.

### 5.3 Mint interaction flow

Mint click event:

- `click_recruit`:

Steps:

1. Validate state:
   - Ensure wallet connected and on Base.
   - Ensure phase is open for chosen mint type.
   - Ensure quantity is allowed by per wallet and per transaction limits.
2. If validation fails:
   - Show inline error message, keep form visible.
3. If validation passes:
   - Trigger contract write with wagmi.
   - Set local `mint_status` to `pending`.
   - Replace button label with “Writing to Archive…”.
   - Show a three step indicator:
     - Step 1: “Sending transaction”
     - Step 2: “Waiting for Base”
     - Step 3: “Binding Archivist traits”
4. On transaction success:
   - Set `mint_status` to `success`.
   - Read minted token IDs from receipt if available or prompt user to refresh.
   - Call backend `/profile` to refresh archivist list.
   - Show minted Archivists as mini cards.
   - Show “Send to Archive Run” button routing to `/play`.
5. On transaction error:
   - Set `mint_status` to `error`.
   - Show friendly error message:
     - If user rejected in wallet:
       - “Mint cancelled in wallet. You can try again when ready.”
     - If onchain revert:
       - “Mint failed. Check supply or limits and try again.”

Feedback:

- Button should have a pulse animation while pending.
- On success, newly minted cards slide in with a short glow.

---

## 6. Play Page: Archivist Selection and Demo

Route: `/play`

### 6.1 Layout and sections

- Header:
  - “Choose your Archivist”
  - Subtitle line, with hint about runs.
- Main area:
  - Archivist grid or carousel.
  - Each card shows:
    - Order badge
    - Level and XP bar
    - Three core stats as bars
    - Token id or generated name
- Side area:
  - Run mode panel:
    - “Standard Run” (default)
    - “Demo Run” (toggle or chip)
    - Short explanation of differences.

### 6.2 Data loading

On mount:

1. If `auth_authenticated`:
   - Fetch `/profile` if not already cached.
   - Populate archivist list.
2. If not authenticated:
   - Show two paths:
     - Login to use real Archivists.
     - Run Demo without login.

States:

- `play_loading_profile`
- `play_no_archivists`
- `play_archivists_available`
- `play_demo_mode`

### 6.3 Archivist selection flow

Events:

- `click_archivist_card(tokenId)`:
  - Set `selected_archivist` in local state.
  - Visually highlight selected card.

UI reaction:

- Show selected card in a “Mission briefing” panel with:
  - Traits summary (Order, Role, Origin).
  - Short text like “Strong in Focus. Good for puzzles and analysis.”

Primary actions:

- “Enter Shard” button:
  - Enabled only when:
    - `selected_archivist` is set
    - `wallet_connected_base`
    - `auth_authenticated`
- “Run Demo” button:
  - Always available (may use a preset Archivist).

Click “Enter Shard”:

1. Set run state to `starting`.
2. Call `POST /runs/start` with:
   - tokenId
   - mode: standard
3. Show compact loading indicator: “Connecting to shard…”.
4. On success:
   - Receive `runId` and `initial_node`.
   - Navigate into RunInterface container (same route or nested `/play/run/:runId`).
   - Pass runId and initial node to RunInterface component.

Error handling:

- If backend returns ownership error:
  - Show “You no longer own this Archivist. Refresh profile.”.
- If backend returns rate limit or server error:
  - Show “Shard servers are overloaded. Try again in a moment.”

### 6.4 Demo run flow

Click “Run Demo”:

1. If backend supports demo:
   - Call `POST /runs/start` with `mode: demo`.
2. Else:
   - Initialize local stub run with built in seed and nodes.
3. Navigate into RunInterface with demo flag.
4. At end of demo run:
   - Show summary screen with CTA:
     - “Recruit an Archivist” (route `/mint`)
     - “Connect wallet to save progress” if login not active.

---

## 7. RunInterface: Full Interaction and State Machine

RunInterface is the core game UI.

### 7.1 Context and inputs

Props or store inputs:

- `runId` (string)
- `initialNode` (node object from backend) or `null`
- `mode` (`standard` or `demo`)

Derived state:

- `run_status`:
  - `init`
  - `in_progress`
  - `choice_pending`
  - `resolving_choice`
  - `completed`
  - `error`
  - `expired`
- `current_node`
- `node_history` (list)
- `last_result` (last choice outcome from backend)

### 7.2 UI layout

- Top bar:
  - Archivist info: name or id, level, Order badge.
  - Run info: runId, shard name or type.
  - Integrity bar: visual representation of run health.
- Node panel:
  - Node title
  - Description
  - Tag pills (type, risk, layer)
- Choice panel:
  - List of choice cards:
    - Label
    - Stat hint and difficulty (for example “Focus check, normal”)
    - Risk indicator icon
- Result panel:
  - Hidden at first
  - After choice:
    - Shows roll breakdown and result text.

### 7.3 State machine

Initial:

- If `initialNode` provided:
  - Set `current_node = initialNode`.
  - Set `run_status = in_progress`.
- Else:
  - Load run data via `GET /runs/{runId}`.

Main transitions:

1. `choice_selected`:
   - Only allowed when `run_status = in_progress`.
   - Set `selected_choice_id`.
   - Set `run_status = choice_pending`.
2. `submit_choice`:
   - Immediately after selection, triggered on click.
   - Call `POST /runs/choice` with:
     - runId
     - nodeId
     - choiceId
   - Set `run_status = resolving_choice`.
   - Show inline “Resolving shard outcome” animation.
3. `choice_resolved_success`:
   - On successful response:
     - Update `last_result` with:
       - checks (stat, roll, difficulty, outcome)
       - narration
       - any item rewards in this step
     - Append `current_node` and result to `node_history`.
     - If response has `next_node`:
       - Set `current_node = next_node`.
       - Keep `run_status = in_progress`
       - Fade in next node after a short delay while still showing result.
     - If response has `summary` only:
       - Set `run_status = completed`.
       - Forward to Summary screen with full run data.
4. `choice_resolved_error`:
   - If backend returns error:
     - If `RUN_EXPIRED`:
       - Set `run_status = expired`.
       - Show expired screen (see below).
     - Else:
       - Set `run_status = error`.
       - Show error message with retry option.

### 7.4 Choice interaction details

When user clicks a choice card:

- Immediately:
  - Visually lock other choices (dim and disable).
  - Highlight selected choice.
  - Optionally show mini “rolling” animation near the selected card.
- During resolution:
  - Show a panel:
    - “Checking Focus 12 vs difficulty 15”
    - Animate a d20 roll indicator.
- After outcome:
  - Show result text in Result panel:
    - Success: green accent
    - Partial: amber
    - Failure: red
  - If items awarded:
    - Slide in item card with rarity frame and short description.

The user can see both the outcome and the next node; do not auto scroll away from the outcome instantly.

### 7.5 Expired run handling

If backend signals `RUN_EXPIRED`:

- Switch to `run_status = expired`.
- Show panel:
  - Title: “This shard has collapsed.”
  - Text: short reason and hint.
  - Buttons:
    - “Start a new run with this Archivist”
    - “Return to Archivist selection”

No further choices are allowed on this run.

### 7.6 Run summary screen

On run completion:

- Show large banner:
  - Outcome: “Shard preserved”, “Shard rewritten”, or “Run failed”.
- Show metrics:
  - Score
  - Nodes visited
  - XP gained
  - Level changes (if any) with before/after levels
- Show rewards:
  - Item cards with rarity frame and tag icons.
- Actions:
  - “Run again with this Archivist”:
    - Calls `/runs/start` with same tokenId.
  - “Change Archivist”:
    - Route back to `/play`.
  - “View Profile”:
    - Route to `/profile`.

---

## 8. Profile Page Interaction

Route: `/profile`

### 8.1 Layout

- Left column:
  - Player card:
    - Wallet address
    - Player level
    - Total XP
    - Total runs completed
- Center:
  - Archivist grid or list:
    - For each:
      - Order badge
      - Level
      - Core stats
      - short performance note (for example “Good success rate in puzzles” if available)
- Right:
  - Recent runs feed:
    - Short narrative lines summarizing runs.

### 8.2 Data loading

On mount:

1. If `auth_authenticated`:
   - Fetch `/profile` (or use cached).
2. If not:
   - Prompt login:
     - Show “Connect and sign in to view your Archivists” overlay.

Loading state:

- While loading:
  - Show skeleton cards for player and Archivists.

Error state:

- If `/profile` fails:
  - “Could not reach Archive profile. Check your connection or try again.”

### 8.3 Interactions

- Click on an Archivist card:
  - Open a detail modal or route, showing:
    - Full trait set
    - Stat breakdown
    - Recent runs for that Archivist
    - “Start Run” button.
- Click on a run in feed:
  - Show a compact summary:
    - Node count
    - Outcome
    - Rewards

---

## 9. Error, Loading, and Feedback Patterns

### 9.1 Loading

Standard pattern:

- Use skeletons for cards and lists.
- Use a small inline spinner for buttons only when they trigger network calls.
- Combine with short copy:
  - “Fetching your Archivists from the Archive…”
  - “Loading shard data…”

### 9.2 Errors

Prefer contextual, lore aligned messages:

- Network error:
  - “Archive link lost. Check your connection.”
- Backend error:
  - “The Archive did not accept that request. Try again in a moment.”
- Rate limiting:
  - “You are probing this shard too quickly. Slow down and try again.”

Include technical details only in developer tools console.

### 9.3 Global fallback

If a route fails to load entirely:

- Show a full screen panel:
  - Title: “Interface glitch detected.”
  - Button: “Return to Home”.

---

## 10. Frontend Integration Checklist

For each feature, ensure:

- Mint:
  - Uses contract hooks and wallet state correctly.
  - Handles allowlist and public phases as defined in @GAME_NFT_COLLECTION_SPEC.md and @PRD.md.
- Play and RunInterface:
  - Uses `/runs/start`, `/runs/choice`, and `/runs/{runId}` exactly as in @BACKEND_API.md.
  - Maps `success`, `partial_success`, and `failure` outcomes to visual states.
- Profile:
  - Uses `/profile` and `/archivists/{tokenId}` to populate UI.
- Auth:
  - Uses `/auth/nonce` and `/auth/login` strictly as specified.
- Content:
  - Displays node fields that match @CONTENT_GUIDE.md (title, description, tags, hints).

This spec is the interaction contract between design and implementation. Any meaningful change to flows or states should be reflected here and referenced from @TODO.md.

