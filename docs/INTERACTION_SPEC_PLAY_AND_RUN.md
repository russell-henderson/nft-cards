Nice, this is in a great spot.

Given your priorities, I am going to pick option 2: **Play Page plus RunInterface together**. That gives you a complete playable loop you can actually feel, while still being focused enough to ship quickly.

Below is a **single, comprehensive interaction and component spec** for:

* `PlayPage` (Archivist selection plus Demo)
* `RunInterface` (full run flow)

You can drop this into `docs/INTERACTION_SPEC_PLAY_AND_RUN.md` or similar.

---

````markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Frontend Lead
---

# Neon Archivists Play and Run Frontend Spec

Scope:
This document defines the interaction model, component structure, and backend integration for:

- Play page (Archivist selection plus Demo)
- RunInterface (full Archive Run experience)

Backend systems for runs, traits, items, and expiry are complete and stable. This spec assumes those endpoints behave according to @BACKEND_API.md, @GAME_DESIGN.md, @CONTENT_GUIDE.md.

## 1. High level flows

### 1.1 Standard Run flow

1. User goes to `/play`.
2. If authenticated:
   - Archivists load from `/profile`.
   - User selects an Archivist from the list.
3. User clicks `Enter Shard`.
4. Frontend calls `POST /runs/start` with `tokenId` and `mode: "standard"`.
5. Backend returns `runId` and `initial_node`.
6. Frontend mounts `RunInterface` with `runId` and `initial_node`.
7. User makes a sequence of choices:
   - Each choice calls `POST /runs/choice`.
   - Backend returns outcome and either `next_node` or `summary`.
8. On summary:
   - `RunInterface` shows `RunSummary`.
   - User can:
     - Run again with same Archivist.
     - Change Archivist.
     - View Profile.

### 1.2 Demo Run flow

1. User goes to `/play`.
2. If unauthenticated or no Archivists:
   - Demo mode is prominently offered.
3. User clicks `Run Demo`.
4. Frontend either:
   - Calls `POST /runs/start` with `mode: "demo"`, or
   - Uses a local stub sequence for offline demo.
5. `RunInterface` operates the same as standard, but:
   - Progress is not permanent.
   - End screen includes CTA to mint or connect.

---

## 2. File and component structure

```text
frontend/src/
├── pages/
│   ├── PlayPage/
│   │   ├── PlayPage.tsx
│   │   ├── ArchivistGrid.tsx
│   │   ├── ArchivistCard.tsx
│   │   └── RunModePanel.tsx
│   └── ...
├── components/
│   ├── RunInterface/
│   │   ├── RunInterface.tsx
│   │   ├── RunTopBar.tsx
│   │   ├── NodePanel.tsx
│   │   ├── ChoiceList.tsx
│   │   ├── ChoiceCard.tsx
│   │   ├── ResultPanel.tsx
│   │   └── RunSummary.tsx
│   └── common/
│       ├── LoadingState.tsx
│       ├── ErrorBanner.tsx
│       └── StatBar.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useProfile.ts
│   └── useRunState.ts
└── services/
    └── api.ts
````

You already have routing and basic layout. This spec assumes:

* `AppShell` is in place and wraps the pages.
* `useAuth` exposes wallet and auth status.
* `api.ts` handles base URL, auth headers, and JSON parsing.

---

## 3. Data contracts used by the frontend

Do not change backend shapes without updating @BACKEND_API.md.

### 3.1 Node model (simplified)

From @CONTENT_GUIDE.md and @BACKEND_API.md section 5:

* `Node` object:

  * `node_id: string`
  * `type: "story" | "challenge" | "hazard" | "social" | "boss" | string`
  * `title: string`
  * `description: string`
  * `encounter_tags: string[]`
  * `choices: Choice[]`

* `Choice` object:

  * `choice_id: string`
  * `label: string`
  * `requires_stats?: string[]` (names or keys of stats)
  * `requires_items?: string[]`
  * `hints?: string`

### 3.2 Choice result payload

From `POST /runs/choice` response:

* `node_result`:

  * `checks: CheckResult[]`
  * `outcome: "success" | "partial_success" | "failure"`
  * `narration: string`
  * `items_awarded?: ItemSummary[]`

* `next_node?: Node`

* `summary?: RunSummaryPayload`

`CheckResult` example:

* `stat: "focus" | "resolve" | "glitch_control"`
* `stat_value: number`
* `roll: number` (1 to 20)
* `difficulty: number`
* `outcome: "success" | "partial_success" | "failure"`

`RunSummaryPayload` exposes:

* `run_id`
* `outcome`
* `nodes_visited`
* `xp_gained`
* `level_before`
* `level_after`
* `items_awarded: ItemSummary[]`
* `score`
* `completed_at`

Front end should only rely on documented fields.

---

## 4. PlayPage module

### 4.1 PlayPage.tsx

**Responsibility**

* Orchestrates Archivist loading, selection, and run starting.
* Manages Demo versus Standard mode.

**Inputs**

* Global auth state from `useAuth`:

  * `isAuthenticated`
  * `walletAddress`
* Profile data from `useProfile`:

  * `archivists`
  * `playerLevel`, `playerXp`, etc.

**Internal state**

* `status: "loading" | "no_archivists" | "ready" | "error"`
* `selectedArchivistId: string | null`
* `runMode: "standard" | "demo"`
* `startRunStatus: "idle" | "starting" | "error"`

**Lifecycle**

On mount:

1. If `isAuthenticated`:

   * Call `useProfile` to load `/profile` if not already loaded.
2. Set `status`:

   * `loading` while profile request in flight.
   * `error` if profile request fails.
   * `ready` if `archivists.length > 0`.
   * `no_archivists` if `archivists.length === 0`.

**User interactions**

* When user clicks an Archivist card:

  * Update `selectedArchivistId`.
  * Highlight the card and show details in a side panel.

* When user toggles run mode:

  * Set `runMode`.
  * For `demo`, highlight that no wallet or auth is required.

* When user clicks `Enter Shard`:

  * Only allowed if:

    * `runMode === "standard"`
    * `selectedArchivistId` is set
    * `isAuthenticated === true`
  * Set `startRunStatus = "starting"`.
  * Call `api.startRun({ tokenId, mode: "standard" })`.
  * On success, navigate to RunInterface route:

    * For example: `/play/run/:runId` with `runId` and pass `initialNode` through router state.
  * On error:

    * Set `startRunStatus = "error"`.
    * Show friendly error message.

* When user clicks `Run Demo`:

  * Set `runMode = "demo"`.
  * Call `api.startRun({ mode: "demo" })` if supported.
  * Or instantiate local stub run if offline demo is desired.
  * Navigate to RunInterface route with appropriate props.

**UI states**

* `loading`:

  * Skeleton grid for Archivists.
* `no_archivists` and authenticated:

  * Show message:

    * “You have no Archivists yet. You can run a Demo or recruit one on the Mint page.”
  * Primary CTAs:

    * “Run Demo” (starts demo run)
    * “Go to Mint” (route `/mint`)
* `not authenticated`:

  * Show panel:

    * “Sign in to use real Archivists” plus “Run Demo without sign in”.

### 4.2 ArchivistGrid.tsx

**Responsibility**

* Visual grid or list of Archivist cards.

**Props**

* `archivists: ArchivistSummary[]`
* `selectedId: string | null`
* `onSelect(tokenId: string)`

**Behavior**

* Renders cards in a responsive grid.
* Highlights selected card.
* Calls `onSelect` when user clicks a card.

### 4.3 ArchivistCard.tsx

**Responsibility**

* Single Archivist visual card.

**Props**

* `archivist: ArchivistSummary`

  * `tokenId`
  * `order`
  * `level`
  * `xp`
  * key stats or stat summary
* `isSelected: boolean`
* `onClick: () => void`

**Visual**

* Order badge
* Level and XP bar
* Compact stats bars (Focus, Resolve, Glitch Control)
* Hover and chosen states with glow.

### 4.4 RunModePanel.tsx

**Responsibility**

* Lets user choose Standard or Demo and explains the difference.

**Props**

* `mode: "standard" | "demo"`
* `onModeChange(mode: "standard" | "demo")`
* `isAuthenticated: boolean`
* `hasArchivists: boolean`

**Behavior**

* If not authenticated:

  * Emphasize Demo mode but still show Standard as “Requires sign in”.
* If authenticated but no Archivists:

  * Emphasize Demo plus link to Mint.

---

## 5. RunInterface module

### 5.1 useRunState.ts hook

**Responsibility**

* Encapsulates run state, API calls, and transitions.
* Used by `RunInterface.tsx` for logic.

**Inputs**

* `initialRunId: string`
* `initialNode: Node | null`
* `mode: "standard" | "demo"`

**Internal state**

* `runId`
* `status: "init" | "in_progress" | "choice_pending" | "resolving_choice" | "completed" | "expired" | "error"`
* `currentNode: Node | null`
* `nodeHistory: { node: Node; result: NodeResult | null }[]`
* `lastResult: NodeResult | null`
* `summary: RunSummaryPayload | null`
* `error: string | null`

**Exposed API**

* `state` object that contains all of the above.
* `selectChoice(choiceId: string)`:

  * Sets `selectedChoiceId` in internal state.
* `submitChoice(choiceId: string)`:

  * Calls backend and updates status.
* `restartWithSameArchivist()`:

  * Calls `POST /runs/start` with same tokenId if provided by summary.
* `resetToPlay()`:

  * Clears state and returns to selection page.

**State transitions (pseudocode)**

```pseudo
onInit:
  if initialNode:
    currentNode = initialNode
    status = "in_progress"
  else:
    fetchRunById(runId)
    currentNode = response.current_node
    status = "in_progress"

onSubmitChoice(choiceId):
  if status != "in_progress":
    return

  status = "resolving_choice"
  api.postRunChoice(runId, currentNode.node_id, choiceId)
    .then(response => {
      lastResult = response.node_result
      nodeHistory.append({ node: currentNode, result: response.node_result })

      if response.summary exists:
        summary = response.summary
        status = "completed"
      else if response.next_node exists:
        currentNode = response.next_node
        status = "in_progress"
      else:
        status = "error"
        error = "Unexpected run response"
    })
    .catch(err => {
      if err.code == "RUN_EXPIRED":
        status = "expired"
      else:
        status = "error"
        error = "Choice could not be resolved"
    })
```

### 5.2 RunInterface.tsx

**Responsibility**

* Top level container for run gameplay.
* Connects `useRunState` to presentational components.

**Inputs**

* `runId`
* `initialNode` (optional)
* `mode` ("standard" or "demo")

**Layout**

* `RunTopBar` at top.
* Main layout split:

  * Left: `NodePanel`.
  * Bottom or right: `ChoiceList` and `ResultPanel`.
* On completion: show `RunSummary` instead of node and choices.
* On expired or error: show specialized panel.

**Rendering logic**

* If `status` in `"init" | "in_progress" | "choice_pending" | "resolving_choice"`:

  * Show:

    * `RunTopBar` with Archivist and run info.
    * `NodePanel` with `currentNode`.
    * `ChoiceList` with `currentNode.choices`.
    * `ResultPanel` with `lastResult`.
* If `status === "completed"`:

  * Show `RunSummary` only.
* If `status === "expired"`:

  * Show expired state panel.
* If `status === "error"`:

  * Show error panel with an option to return to Play.

### 5.3 RunTopBar.tsx

**Responsibility**

* Displays high level run context.

**Inputs**

* `archivistInfo` (optional, from profile or run)
* `runId`
* `mode`
* `status`

**Visual**

* Archivist name or id.
* Order badge.
* Level chip.
* Run ID.
* Integrity bar that can be driven by:

  * Node count vs planned count.
  * Backend computed integrity if available.

### 5.4 NodePanel.tsx

**Responsibility**

* Shows current node content.

**Props**

* `node: Node`
* `status` (to vary subtle animations on enter)

**Visual**

* Title.
* Description.
* Tag pills showing type and encounter tags.

**Behavior**

* Smooth fade in when the node changes.
* Optionally brief glitch effect for hazard or glitch heavy nodes.

### 5.5 ChoiceList.tsx and ChoiceCard.tsx

**ChoiceList**

* Props:

  * `choices: Choice[]`
  * `canChoose: boolean` (true only when `status === "in_progress"`)
  * `onChoose(choiceId: string)`
  * `resolvingChoiceId: string | null`

Behavior:

* Disables all cards if `canChoose` is false.
* Highlights `resolvingChoiceId`.

**ChoiceCard**

* Props:

  * `choice: Choice`
  * `disabled: boolean`
  * `isResolving: boolean`
  * `onClick`

Visual:

* Title label.
* Hint line.
* Difficulty indicators (if provided).
* On click:

  * Visual press.
  * Then parent handles resolution.

### 5.6 ResultPanel.tsx

**Responsibility**

* Shows the outcome of the last resolved choice.

**Props**

* `result: NodeResult | null`
* `status`

Visual:

* If no result yet:

  * Show helpful message such as “Choose an action to continue the run.”
* If result exists:

  * Title based on outcome:

    * “Success” or “Partial breach” or “Failure”.
  * List of check results:

    * For each:

      * Stat icon and name.
      * Equation: `stat_value + roll` versus `difficulty`.
      * Outcome.
  * Narration text as styled story paragraph.
  * Small item rewards list if present.

Behavior:

* Fade in after backend returns.
* Use color coding for outcome:

  * Green for success.
  * Amber for partial.
  * Red for failure.

### 5.7 RunSummary.tsx

**Responsibility**

* End of run summary panel.

**Props**

* `summary: RunSummaryPayload`
* `onRunAgain()`
* `onChangeArchivist()`
* `onViewProfile()`

Visual:

* Big outcome banner with icon.
* Stats:

  * Score.
  * Nodes visited.
  * XP gained.
  * Level before and after.
* Items earned:

  * Cards with item name and rarity color.
* Actions:

  * Primary: `Run again with this Archivist`.
  * Secondary: `Change Archivist`.
  * Tertiary: `View Profile`.

---

## 6. Backend integration points

Use `services/api.ts` to centralize these calls.

Recommended functions:

* `startRun(params: { tokenId?: string; mode: "standard" | "demo" }): Promise<{ runId: string; initialNode: Node }>`
* `submitChoice(params: { runId: string; nodeId: string; choiceId: string }): Promise<{ nodeResult: NodeResult; nextNode?: Node; summary?: RunSummaryPayload }>`
* `getRun(runId: string): Promise<{ currentNode: Node; status: string; summary?: RunSummaryPayload }>`
* `getProfile(): Promise<ProfilePayload>` used by PlayPage.

Each function:

* Adds auth header when token is present.
* Throws structured errors containing:

  * `code` such as `RUN_EXPIRED`, `RATE_LIMITED`, `UNAUTHORIZED`.
  * `message` for user facing context.

`useRunState` should interpret these codes and switch state accordingly.

---

## 7. Frontend specific TODO items for Play and Run

You can add these directly under `[frontend]` in @TODO.md.

```markdown
### Phase 2 - Core gameplay implementation

- [ ] Implement PlayPage module:
  - Create `frontend/src/pages/PlayPage/PlayPage.tsx`
  - Wire Play route in router to use PlayPage
  - Integrate `useAuth` and `useProfile` to load archivists
  - Implement state handling for `loading`, `no_archivists`, `ready`, `error`

- [ ] Implement ArchivistGrid and ArchivistCard:
  - Create `frontend/src/pages/PlayPage/ArchivistGrid.tsx`
  - Create `frontend/src/pages/PlayPage/ArchivistCard.tsx`
  - Support selection and hover states with strong visual feedback

- [ ] Implement RunModePanel:
  - Create `frontend/src/pages/PlayPage/RunModePanel.tsx`
  - Support `standard` and `demo` mode selection
  - Show appropriate copy for unauthenticated users

- [ ] Implement `api.startRun` and integrate with PlayPage:
  - Add `startRun` to `frontend/src/services/api.ts` using @BACKEND_API.md
  - On success, navigate to RunInterface with `runId` and `initialNode`
  - On error, show friendly error banner

- [ ] Implement `useRunState` hook:
  - Create `frontend/src/hooks/useRunState.ts`
  - Manage run state machine for `in_progress`, `resolving_choice`, `completed`, `expired`, `error`
  - Call `api.submitChoice` and update state from responses

- [ ] Implement RunInterface container:
  - Create `frontend/src/components/RunInterface/RunInterface.tsx`
  - Render RunTopBar, NodePanel, ChoiceList, and ResultPanel based on `useRunState`
  - Handle routing input for `runId`, `mode`, and `initialNode`

- [ ] Implement presentational RunInterface components:
  - `RunTopBar.tsx` for Archivist and run context
  - `NodePanel.tsx` for node content
  - `ChoiceList.tsx` and `ChoiceCard.tsx` for choices
  - `ResultPanel.tsx` for outcome display
  - `RunSummary.tsx` for completion screen with CTAs

- [ ] Implement Demo Run integration:
  - If backend supports demo: call `/runs/start` with `mode: "demo"`
  - Otherwise: create local stub path in `useRunState` for demo mode
  - Show clear “Demo only” banner in RunInterface

- [ ] Add tests:
  - Component tests for PlayPage selection and run mode toggling
  - Component tests for RunInterface rendering states (in progress, completed, expired)
  - Integration test for demo run flow (start, choice, completion)
```
