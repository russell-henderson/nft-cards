---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Frontend Lead
---

# UI_POLISH_PLAN.md

Front end styling and microinteraction task list for Neon Archivists Season 1.  
This plan assumes core gameplay and flows are implemented and working.  
Scope is visual, experiential, and accessibility polish only. Logic and API shapes must not change.

References:  
- @PRD.md sections 5.1 and 6  
- @GAME_DESIGN.md sections 3, 4, 5, 6  
- @CONTENT_GUIDE.md sections 3, 5, 7  
- @TODO.md [frontend] section for completed features

---

## 1. Goals and constraints

**Goals**

- Make the experience feel cohesive, cinematic, and readable.  
- Highlight choices and outcomes so players always understand what happened and why.  
- Keep the UI light on cognitive load and friendly for repeated runs.

**Constraints**

- Do not change endpoint shapes, request payloads, or response contracts.  
- Do not alter game rules, XP curves, item drops, or stat formulas.  
- Keep existing component structure. New components are fine, but do not break external APIs.

---

## 2. Visual language foundation

Update global styling to support a consistent Neon Archivists look.

Target files:  

- `frontend/src/components/Layout/AppShell.tsx` or equivalent  
- `frontend/src/index.css` or global stylesheet  
- Any theme file used globally

Tasks:

- [ ] Define a small set of design tokens in CSS variables or theme config:
  - Primary accent for success and positive actions  
  - Warning accent for partial outcomes and alerts  
  - Failure accent for negative outcomes  
  - Background layers (base surface, elevated panels)  
  - Typography scale for headings, body, captions  
- [ ] Apply these tokens to root layout, headers, and panel backgrounds.  
- [ ] Ensure body text color is readable on both dark and light surfaces with sufficient contrast (see @CONTENT_GUIDE.md tone guidance).  
- [ ] Introduce a consistent border radius and elevation pattern for cards and panels.  
- [ ] Normalize spacing scale (margin and padding units) across pages.

---

## 3. AppShell and layout coherence

Make all pages feel like part of the same console.

Target files:  

- `frontend/src/components/Layout/AppShell.tsx`  
- Any shared header, footer, and navigation components

Tasks:

- [ ] Ensure AppShell provides a consistent frame with:
  - Top bar for app title and status  
  - Side navigation or top navigation for Home, Mint, Play, Profile  
- [ ] Add a subtle background pattern or gradient hinting at a digital archive environment.  
- [ ] Ensure navigation clearly indicates the active page.  
- [ ] Add a small global status area for:
  - Wallet connection state  
  - Chain indicator (Base Sepolia or Base mainnet)  
  - Auth state (signed in to backend or not)  
- [ ] Verify all pages use AppShell and do not render full screen outside of it.

---

## 4. Play page and Archivist selection polish

Make Archivist selection feel like a character select screen.

Target files:  

- `frontend/src/pages/PlayPage/PlayPage.tsx`  
- `frontend/src/pages/PlayPage/ArchivistGrid.tsx`  
- `frontend/src/pages/PlayPage/ArchivistCard.tsx`  
- `frontend/src/pages/PlayPage/RunModePanel.tsx`

### 4.1 Archivist grid and cards

Tasks:

- [ ] Style Archivist cards as prominent selectable panels:
  - Order badge near the top (color or emblem per Order if available)  
  - Level and XP progress bar  
  - Summary of core stats (focus, resolve, glitch_control, link_capacity) as compact horizontal bars or icons  
- [ ] Add hover state:
  - Slight elevation  
  - Subtle glow on card border  
- [ ] Add selected state:
  - Stronger border and glow  
  - Slight scale up or highlight of the card  
- [ ] On selection, show a detail panel:
  - Selected Archivist name or label  
  - Traits list (Order, Role, Origin Layer, etc.)  
  - One line flavor description that matches @CONTENT_GUIDE.md tone  
- [ ] Ensure card layout is responsive:
  - Grid for desktop  
  - Stacked cards for mobile

### 4.2 Run mode panel (Standard vs Demo)

Tasks:

- [ ] Style `RunModePanel` as a clear choice between two modes:
  - Standard mode block with explanation:
    - Uses owned Archivists  
    - Progress counts, items saved  
  - Demo mode block with explanation:
    - Uses loaner Archivist  
    - No permanent progress  
- [ ] Add visual emphasis when Demo mode is recommended:
  - If user is not authenticated  
  - If user has zero Archivists  
- [ ] Add a short bullet list under each mode listing what is retained or not.  
- [ ] Ensure the primary call to action on Play page is always obvious:
  - Either “Enter Shard” for Standard mode when ready  
  - Or “Run Demo” when Standard is not available.

---

## 5. RunInterface microinteractions

This is the core experience. Focus polish here first.

Target files:  

- `frontend/src/components/RunInterface/RunInterface.tsx`  
- `frontend/src/components/RunInterface/RunTopBar.tsx`  
- `frontend/src/components/RunInterface/NodePanel.tsx`  
- `frontend/src/components/RunInterface/ChoiceList.tsx`  
- `frontend/src/components/RunInterface/ChoiceCard.tsx`  
- `frontend/src/components/RunInterface/ResultPanel.tsx`  
- `frontend/src/components/RunInterface/RunSummary.tsx`  
- `frontend/src/hooks/useRunState.ts`

### 5.1 Node transitions

Tasks:

- [ ] When `currentNode` changes, animate `NodePanel`:
  - Short fade in for the entire panel  
  - Optional slight upward motion or scale from 0.98 to 1.0  
- [ ] Maintain consistent layout to avoid layout shift:
  - Fixed width content column with scroll area for long descriptions  
- [ ] Visually differentiate node types:
  - Story nodes softer and calm  
  - Challenge nodes with sharper accents  
  - Hazard nodes with glitch border or warning stripe  
  - Boss nodes with more dramatic framing

### 5.2 Choice interactions

Tasks:

- [ ] Style ChoiceCard with:
  - Clear clickable surface  
  - Title label and optional hint line (difficulty or risk)  
- [ ] Hover state:
  - Elevation and border highlight  
  - Pointer cursor, focus outline for keyboard navigation  
- [ ] Selected and resolving state:
  - When user clicks a choice and request is in flight:
    - Disable all ChoiceCards  
    - Show spinner or “resolving” indicator on the clicked card  
- [ ] Add subtle time based feedback:
  - Use a short delay on hover effect removal so the UI feels smooth

### 5.3 Result panel clarity

Tasks:

- [ ] Redesign `ResultPanel` layout for readability:
  - Header row:
    - Outcome label with color coding:
      - Success uses success accent  
      - Partial success uses warning accent  
      - Failure uses failure accent  
  - Middle section:
    - List of stat checks:
      - One row per stat:
        - Stat name  
        - Expression text such as “roll 14 plus focus 3 versus DC 15”  
        - Small icon for outcome  
  - Bottom section:
    - Narration text styled like a log or transcript
- [ ] Ensure narration supports scanning:
  - Max line length comfortable  
  - Enough spacing between paragraphs  
- [ ] If items are awarded, render them under narration:
  - Small item chips with rarity coloring

### 5.4 Run summary as reward screen

Tasks:

- [ ] Improve `RunSummary` to feel like a reward screen:
  - Outcome banner at top with icon and text (for example “Archive secured” or “Run compromised”)  
  - XP bar that animates from previous level to new level:
    - Use request payload to get level_before, level_after, and xp_gained  
  - Items list:
    - Render each item as a card with:
      - Item name  
      - Rarity badge  
- [ ] Add clear call to action buttons:
  - Primary: “Run again with this Archivist”  
  - Secondary: “Choose a different Archivist”  
  - Tertiary: “Open profile dossier”  
- [ ] Ensure summary layout works on mobile screens without overflow.

---

## 6. Mint page cohesion

Unify Mint page with Play and Profile aesthetics.

Target files:  

- `frontend/src/pages/Mint.tsx`  
- Any shared components used on Mint

Tasks:

- [ ] Add a short narrative header that matches @CONTENT_GUIDE.md tone:
  - Simple copy about “recruiting new Archivists to descend into the city”  
- [ ] Style supply and price section as a clear information card:
  - Remaining supply  
  - Mint price  
  - Network status indicator  
- [ ] Style the mint action area:
  - Quantity selector with clear plus and minus controls  
  - Primary “Mint” button with clear disabled states and loading state  
- [ ] Show transaction feedback inline:
  - Pending state with small spinner and “Sending transaction” text  
  - Success state with confirmation and quick link to Play page  
  - Error state with readable message and simple suggestions

---

## 7. Profile page as Archivist dossier

Make the Profile page feel like a control room for the player.

Target files:  

- `frontend/src/pages/Profile.tsx`  
- Components used to render Archivists, runs, and items

Tasks:

- [ ] Add a player summary header:
  - Player level  
  - Total runs completed  
  - Runs completed this Season  
- [ ] Present Archivists as a mini grid similar to Play page, with:
  - Level and key stats  
  - Short summary of notable achievements if available  
- [ ] For recent runs:
  - Use a timeline or list with:
    - Run date  
    - Archivist used  
    - Outcome and score  
  - Basic icon or color coding for success and failure  
- [ ] For items:
  - Show inventory with rarity color and simple grouping  
- [ ] Ensure Profile layout reuses visual language defined in sections 2 and 3.

---

## 8. Global feedback states

Unify loading, error, and toast patterns.

Target files:  

- Shared components such as `LoadingState.tsx`, `ErrorBanner.tsx`, or new equivalents

Tasks:

- [ ] Define a single loading component:
  - Spinner or subtle animated indicator  
  - Optional short text like “Syncing with archives”  
- [ ] Define a single error banner component:
  - Clear text, optional icon  
  - Variants for:
    - Network errors  
    - Backend errors with message  
    - Rate limiting (`429`) with “Try again after a moment”  
- [ ] Replace ad hoc loading and error messages in:
  - Play page  
  - RunInterface  
  - Mint page  
  - Profile page  
- [ ] Optional: add lightweight toast notifications for:
  - Successful login  
  - Successful mint  
  - Run saved or completed

---

## 9. Optional audio and subtle effects

Audio and extra effects are optional but can enhance immersion.

Target files:  

- A simple audio manager module (for example `frontend/src/services/audio.ts`)  
- Integrations in RunInterface and AppShell

Tasks:

- [ ] Implement a basic audio manager with:
  - Ambient track control  
  - Sound effect playback with volume settings  
- [ ] Add simple controls in settings or top bar:
  - Toggle mute for music  
  - Toggle mute for effects  
- [ ] Hook small sounds to:
  - Choice click  
  - Outcome resolution  
  - Run completion  
- [ ] Ensure audio is subtle, not distracting, and works gracefully when disabled.

---

## 10. Accessibility and responsiveness

Make sure the polished UI remains accessible and usable.

Tasks:

- [ ] Verify all interactive elements:
  - Have visible focus states  
  - Are reachable by keyboard navigation in a logical order  
- [ ] Ensure color contrast meets WCAG AA for text on backgrounds.  
- [ ] Confirm that ChoiceCard labels are clear and descriptive without relying on color alone.  
- [ ] Test on at least:
  - Small mobile width  
  - Tablet width  
  - Desktop width  
- [ ] Fix any layout issues where content overflows or becomes unreadable at narrow widths.

---

## 11. Execution order recommendation

Suggested order of execution for Cursor:

1. Foundation and AppShell  
   - Sections 2 and 3  
2. RunInterface polish  
   - Section 5  
3. Play page and Archivist selection  
   - Section 4  
4. Mint and Profile cohesion  
   - Sections 6 and 7  
5. Global feedback and accessibility  
   - Sections 8 and 10  
6. Optional audio  
   - Section 9  

Each step should run tests already defined for the frontend and verify that all existing flows still work.

---

## 12. Completion checklist

Mark these when the UI polish phase is considered done for Season 1:

- [ ] Core color, typography, and spacing tokens set and applied  
- [ ] AppShell and navigation look consistent across all pages  
- [ ] Play page and Archivist selection feel like a character select experience  
- [ ] RunInterface clearly communicates node type, choice, and outcome with microinteractions  
- [ ] RunSummary feels rewarding and readable  
- [ ] Mint and Profile pages share the same visual language  
- [ ] Loading, errors, and toasts behave consistently across the app  
- [ ] Accessibility and responsiveness checks passed on key viewports  
- [ ] Optional audio and effects integrated or explicitly deferred
