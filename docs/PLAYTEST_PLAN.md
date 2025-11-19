---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Design and Gameplay Lead
---

# PLAYTEST_PLAN.md

Structured playtest plan for Neon Archivists: Archive Runs  
Season 1: Static in the Spire

This document defines how to test the current build, what to observe, and when the Season 1 MVP is considered ready for a public or soft launch.

References:  
- @PRD.md  
- @GAME_DESIGN.md  
- @CONTENT_GUIDE.md  
- @BACKEND_API.md  
- @UI_POLISH_PLAN.md  
- @TODO.md  

---

## 1. Playtest goals

Primary goals:

- Verify that the core game loop feels clear and satisfying  
  Mint → connect → select Archivist → run → summary → run again  
- Validate that Season 1 narrative and node content feel coherent and replayable  
- Confirm that the polished UI reduces confusion and friction  
- Catch any critical bugs in runs, rewards, and progression

Secondary goals:

- Gather first impressions about difficulty, fairness, and rewards  
- Collect feedback on visual style, readability, and feedback states  
- Identify any pain points in wallet connect, auth, and mint flows

Out of scope for this round:

- Long term economy balance  
- Future seasons  
- Advanced features beyond Season 1 MVP

---

## 2. Test environments and builds

Environments:

- Local developer environment  
- Staging environment (preferred for external testers)  
  - Backend: Base Sepolia integration  
  - Frontend: staging URL with same UI as production

Build requirements:

- Season 1 content fully deployed  
- Backend gameplay endpoints available and stable  
- Frontend with UI polish changes deployed  
- Telemetry logging available if implemented (not required but recommended)

---

## 3. Tester profiles

Target a mix of the following tester types:

1. Web3 familiar player  
   - Comfortable with wallets and testnet tokens  
   - Can test full chain and mint flow

2. Narrative or roguelite player  
   - Interested in story and choices  
   - Can give strong feedback on flow and writing

3. Fresh player with minimal Web3 experience  
   - Ideal for testing Demo mode and non mint experience  
   - Helps reveal UX friction and confusing terminology

Aim for at least:

- 2 to 3 testers in each category  
- 3 to 5 runs per tester

---

## 4. Core test scenarios

Each scenario below describes a flow that should be tested end to end.

### Scenario A: Demo run only

Goal: Validate that a new player can experience a full run without a wallet.

Steps:

1. Open Play page without connecting a wallet.  
2. Use Demo mode option.  
3. Play through one full run, making choices without guidance.  
4. Reach RunSummary and read outcome, XP, and rewards.  
5. Observe call to action to connect or mint after Demo.

Observations:

- Does the player understand what a “run” is by the end  
- Is it clear that Demo progress is not permanent  
- Does the UI guide them toward mint or connect in a natural way

---

### Scenario B: Full run with owned Archivist

Goal: Validate core loop with real Archivist and progression.

Steps:

1. Connect wallet.  
2. If needed, mint one Archivist via Mint page.  
3. Go to Play page and select an Archivist.  
4. Start standard run.  
5. Make choices until run completes.  
6. Visit Profile page after run to review updated level, runs, and items.

Observations:

- Any confusion during mint or connect  
- Clarity of Archivist selection and stat display  
- How understandable the ResultPanel is during choices  
- Whether RunSummary feels rewarding

---

### Scenario C: Multiple runs and difficulty feel

Goal: Check pacing and how difficulty feels across several runs.

Steps:

1. Choose one Archivist and perform three runs in a row.  
2. In each run, try different risk levels when choices offer low versus high risk.  
3. Notice any node or branch that feels unfair or repetitive.  

Observations:

- How often failure feels cheap instead of earned  
- Whether players feel they understand why they failed  
- Which nodes or choices stand out positively or negatively

---

### Scenario D: Edge cases and interruptions

Goal: Observe behavior under less ideal conditions.

Steps:

1. Start a run and close the tab mid run.  
2. Reopen the app and log back in.  
3. Check how the app handles active or expired runs.  
4. Attempt to start multiple runs quickly to test rate limits and messaging.  

Observations:

- Clarity of error messages and recovery paths  
- Whether players feel “stuck” or unsure what to do next  
- Any surprising states in RunInterface or Play

---

## 5. Observation checklist

During each session, capture the following:

Gameplay understanding:

- Can the player state, in their own words, what their objective is  
- Do they grasp what stats do and how they influence outcomes  
- Do they understand what XP and levels mean for Archivists

UI and feedback:

- Does the player notice and understand hover and resolving states on choices  
- Can they tell what outcome they received (success, partial, failure) without explanation  
- Is the RunSummary screen readable and satisfying

Narrative and content:

- Do the Season 1 nodes feel connected to a single scenario  
- Are there any nodes that feel out of tone or confusing  
- Does the boss sequence feel climactic or abrupt

Technical issues:

- Errors, crashes, unhandled toasts  
- Layout issues on different devices  
- Performance issues in transitions or animations

---

## 6. Metrics and telemetry (optional but recommended)

If telemetry is implemented, collect basic metrics for this playtest window:

- Number of runs started per tester  
- Number of runs completed per tester  
- Average nodes per run  
- Success and failure rates per node and per difficulty band  
- Average XP gained per run  
- Distribution of item rarities dropped

Use these to:

- Identify nodes with extreme failure rates compared to their intended difficulty  
- Spot nodes that never appear or appear too often  
- Check that rewards are not overly generous or stingy

---

## 7. Feedback capture

Provide testers with a simple form or script to capture feedback after each session.

Suggested questions:

1. In one sentence, what is this game about  
2. How clear or confusing was the interface on your first run  
3. Which screen did you like the most and why  
4. Which moment felt the most confusing or frustrating  
5. Did failure runs feel fair or unfair  
6. What would you most like to see improved in:
   - Visuals  
   - Story  
   - Rewards or progression  
7. Would you play another run without being asked to test

Encourage short text answers and optional additional notes.

---

## 8. Bug and issue tracking

For this playtest, track issues in a simple and visible way, for example:

- `docs/PLAYTEST_ISSUES.md`  
- GitHub issues with a `playtest` label

Each issue should include:

- Environment (local or staging)  
- Scenario (A, B, C, or D)  
- Steps to reproduce  
- Expected versus actual behavior  
- Screenshots if available

---

## 9. Tuning and iteration loop

After a playtest batch:

1. Review bugs and fix any critical issues that block runs or progression.  
2. Review telemetry (if available) to identify:
   - Overly punishing or overly easy nodes  
   - Nodes that rarely appear  
3. Adjust:
   - Node difficulty hints or DC values  
   - Small narrative clarifications where confusion is common  
   - Minor UX tweaks to improve clarity (labels, tooltips, copy)  
4. Run a smaller follow up playtest focused on previously problematic parts.

Aim for one or two short iteration cycles before a wider release.

---

## 10. Exit criteria for Season 1 MVP

Season 1 is ready for soft launch when:

- At least five external testers have completed multiple runs without encountering blocking issues  
- Testers can describe the core loop and objective without guidance  
- No critical bugs remain in:
  - Run start and choice progression  
  - RunSummary and progression updates  
  - Archivist selection and Profile views  
- Failure rates across nodes generally align with intended difficulty bands  
- UI is readable and usable on desktop and at least one mobile viewport

Once these criteria are met, you can move focus to:

- CI and deployment hardening  
- Simple marketing or onboarding materials  
- Planning for Season 2 content and additional systems
