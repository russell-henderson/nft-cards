---
Version: 1.0.0
Last Updated: 2025-01-XX
Status: Active
---

# Playtest Guide for Neon Archivists: Archive Runs

Welcome! This guide will help you test **Neon Archivists: Archive Runs** Season 1. Your feedback is crucial for making the game better.

## Quick Start

### What is Neon Archivists?

Neon Archivists is a narrative strategy game where you play as Archivists—characters who explore corrupted digital shards. Each Archivist is an NFT with unique traits that affect gameplay. You make choices, face stat checks, and earn progression rewards.

### Two Ways to Play

**Demo Mode** (No wallet needed)
- Try the game without connecting a wallet
- No permanent progress saved
- Perfect for getting a feel for the game

**Standard Mode** (Requires wallet)
- Use your owned Archivist NFTs
- Progress is saved permanently
- Earn XP, levels, and items

---

## Accessing the Staging Environment

### Staging URLs

- **Frontend**: [Staging URL will be provided]
- **Backend**: [Backend URL will be provided]
- **Network**: Base Sepolia Testnet

### Getting Started

1. **Open the staging frontend URL** in your browser
2. **Choose your mode**:
   - For Demo: Just click "Run Demo" on the Play page
   - For Standard: Connect your wallet (see Wallet Setup below)

---

## Wallet Setup (For Standard Mode)

### Step 1: Get a Wallet

If you don't have a wallet:
- Install MetaMask or another Web3 wallet
- Create a new wallet or import an existing one

### Step 2: Add Base Sepolia Testnet

1. Open your wallet extension
2. Add Base Sepolia network:
   - Network Name: Base Sepolia
   - RPC URL: `https://sepolia.base.org`
   - Chain ID: 84532
   - Currency Symbol: ETH
   - Block Explorer: `https://sepolia.basescan.org`

### Step 3: Get Testnet ETH

You'll need testnet ETH to mint Archivists:
- Use a Base Sepolia faucet (links will be provided)
- Request testnet ETH to your wallet address

### Step 4: Connect Your Wallet

1. On the staging site, click "Connect Wallet"
2. Select your wallet provider
3. Approve the connection
4. Sign in when prompted (this verifies ownership)

---

## What to Test

We've prepared four test scenarios. Try at least **Scenario A** and **Scenario B**:

### Scenario A: Demo Run Only

**Goal**: Experience the game without a wallet

**Steps**:
1. Open the Play page **without** connecting a wallet
2. Click "Run Demo"
3. Play through one full run, making choices
4. Read the Run Summary screen
5. Notice the call to action to connect or mint

**What to observe**:
- Do you understand what a "run" is by the end?
- Is it clear that Demo progress is not permanent?
- Does the UI guide you toward minting or connecting naturally?

---

### Scenario B: Full Run with Owned Archivist

**Goal**: Test the complete game loop with progression

**Steps**:
1. Connect your wallet (see Wallet Setup above)
2. If needed, mint one Archivist on the Mint page
3. Go to Play page and select your Archivist
4. Start a standard run
5. Make choices until the run completes
6. Visit your Profile page to see updated level, runs, and items

**What to observe**:
- Any confusion during mint or wallet connection?
- Is Archivist selection and stat display clear?
- Do you understand the ResultPanel during choices?
- Does the Run Summary feel rewarding?

---

### Scenario C: Multiple Runs and Difficulty

**Goal**: Check how difficulty feels across several runs

**Steps**:
1. Choose one Archivist
2. Perform **three runs in a row**
3. Try different risk levels (low vs high risk choices)
4. Notice any nodes that feel unfair or repetitive

**What to observe**:
- Do failures feel earned or cheap?
- Do you understand why you failed?
- Which nodes or choices stand out (positively or negatively)?

---

### Scenario D: Edge Cases

**Goal**: Test behavior under less ideal conditions

**Steps**:
1. Start a run and **close the tab** mid-run
2. Reopen the app and log back in
3. Check how the app handles your active or expired run
4. Try starting multiple runs quickly (to test rate limits)

**What to observe**:
- Are error messages clear?
- Do you feel "stuck" or know what to do next?
- Any surprising states in the interface?

---

## How to Report Issues

### Option 1: Use the Issue Tracker

Report issues in `docs/PLAYTEST_ISSUES.md` or via the provided issue tracker link.

Include:
- **Environment**: Local or Staging
- **Scenario**: A, B, C, or D
- **Steps to reproduce**: What you did
- **Expected behavior**: What should happen
- **Actual behavior**: What actually happened
- **Screenshots**: If possible

### Option 2: Fill Out Feedback Form

Complete the feedback form (see `PLAYTEST_FEEDBACK_TEMPLATE.md` or the provided form link).

---

## Tips for Testing

1. **Play naturally**: Don't overthink your choices—play as you would normally
2. **Take notes**: Jot down moments of confusion or delight
3. **Try different paths**: Make different choices in different runs
4. **Test on different devices**: Desktop and mobile if possible
5. **Be honest**: Negative feedback is just as valuable as positive

---

## What We're Looking For

### Gameplay Understanding
- Can you explain, in your own words, what the objective is?
- Do you understand what stats do and how they affect outcomes?
- Do you understand XP and levels for Archivists?

### UI and Feedback
- Do you notice and understand hover states on choices?
- Can you tell what outcome you received (success, partial, failure)?
- Is the Run Summary screen readable and satisfying?

### Narrative and Content
- Do the Season 1 nodes feel connected to a single scenario?
- Are there any nodes that feel confusing or out of tone?
- Does the boss sequence feel climactic?

### Technical Issues
- Any errors, crashes, or unhandled messages?
- Layout issues on your device?
- Performance problems with animations or transitions?

---

## Questions?

If you have questions or need help:
- Check `STAGING_ACCESS.md` for technical setup details
- Contact the playtest coordinator (contact info will be provided)

---

## Thank You!

Your time and feedback help make Neon Archivists better. We appreciate your participation!

