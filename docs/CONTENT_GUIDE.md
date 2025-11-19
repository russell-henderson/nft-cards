````markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# CONTENT_GUIDE.md  
## Neon Archivists: Archive Runs Narrative and Encounter Guide

---

## 1. Purpose

This guide describes how to write content for Archive Runs:

- Story tone and themes  
- How to structure nodes, choices, and narrations  
- How to use tags, difficulty, and stat checks  
- Concrete examples for each node type  

Writers and designers should use this guide to keep all encounters consistent with the game systems defined in `GAME_DESIGN.md` and the product goals in `PRD.md`.

---

## 2. Tone, Voice, and Themes

### 2.1 Tone

Overall tone:

- Futurist and grounded in digital metaphors  
- Clear and readable, with light stylization  
- Occasional poetic lines are fine, but clarity comes first  

Avoid:

- Heavy technobabble with no meaning  
- Pure comedy or slapstick  
- Grimdark horror that conflicts with a reflective, curious mood  

### 2.2 Narrative Voice

Use second person present tense for player actions:

- "You step into the shard"  
- "You raise the Echo Lens"  

Use concise descriptive text:

- One or two concise sentences for the main description  
- Optional short follow up for color or consequence  

### 2.3 Core Themes

- Preservation of memory in digital worlds  
- Tension between stability and chaos  
- Ethical questions around rewriting events  
- Collaboration between different Orders of Archivists  

Weave these themes into nodes and choices where possible.

---

## 3. Node Structure

### 3.1 Node Components

Each node has:

- `node_id`  
- `type`  
- `title`  
- `description`  
- `encounter_tags`  
- `choices`  

Each choice has:

- `choice_id`  
- `label`  
- Optional `requires_stats` and `requires_items`  
- Optional `hints`  

### 3.2 Writing Rules

**Title**

- Short and specific  
- 2 to 5 words  
- Example: "Static Market", "Collapsed Alley", "Glitch Core"  

**Description**

- First sentence sets the scene  
- Second sentence (optional) adds one detail or tension  
- Target length 25 to 70 words  

**Choices**

- 2 to 3 per node  
- Labels describe the action clearly  
- Each choice should signal risk or intent  

Bad example:

- "Option 1", "Option 2"  

Good example:

- "Scan the storefronts for anomalies"  
- "Push through the crowd toward the signal"  

---

## 4. Node Types and Patterns

This section gives templates and examples for each node type.

### 4.1 Story Node

Purpose: Set context and light branching with low risk.

**Template**

- Type: `"story"`  
- Checks: None or very light  
- Use when introducing a shard or shifting scenes  

**Example Node**

```json
{
  "node_id": "market-entry-1",
  "type": "story",
  "title": "Static Market",
  "description": "You arrive in a market street frozen between frames. Vendors and customers hang mid gesture while neon signs flicker through old advertisements.",
  "encounter_tags": ["intro", "market", "low-risk"],
  "choices": [
    {
      "choice_id": "observe",
      "label": "Observe the frozen crowd before acting",
      "requires_stats": [],
      "requires_items": [],
      "hints": {
        "difficulty": "easy"
      }
    },
    {
      "choice_id": "poke-signal",
      "label": "Reach straight for the loudest signal in the static",
      "requires_stats": [],
      "requires_items": [],
      "hints": {
        "difficulty": "unknown"
      }
    }
  ]
}
````

### 4.2 Challenge Node

Purpose: Core gameplay node driven by a stat check.

**Template**

* Type: `"challenge"`
* Exactly one or two main stat checks
* Clear risk and clear reward

**Example Node**

```json
{
  "node_id": "signal-branch-2",
  "type": "challenge",
  "title": "Signal Fork",
  "description": "Three overlapping signals press at the edge of your awareness. One feels stable, one unstable, one muted but deep.",
  "encounter_tags": ["challenge", "focus"],
  "choices": [
    {
      "choice_id": "stable-signal",
      "label": "Lock onto the stable channel",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal"
      }
    },
    {
      "choice_id": "unstable-signal",
      "label": "Ride the unstable spike",
      "requires_stats": ["glitch_control"],
      "requires_items": [],
      "hints": {
        "difficulty": "hard"
      }
    }
  ]
}
```

Write node resolution text (stored in the backend) for success, partial success, and failure. Keep each result to 1 to 3 sentences.

### 4.3 Hazard Node

Purpose: Apply pressure and possible strong penalties.

**Template**

* Type: `"hazard"`
* Uses Resolve and possibly Glitch Control
* Make risk visible in the description

**Example Node**

```json
{
  "node_id": "collapse-3",
  "type": "hazard",
  "title": "Digital Collapse",
  "description": "The shard ground beneath you warps into a funnel of falling tiles. Segments of street peel away and spin into a data well below.",
  "encounter_tags": ["hazard", "risk-high"],
  "choices": [
    {
      "choice_id": "jump-gap",
      "label": "Leap across the breaking tiles",
      "requires_stats": ["resolve"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal"
      }
    },
    {
      "choice_id": "anchor-glitch",
      "label": "Use glitch energy to anchor the local grid",
      "requires_stats": ["glitch_control"],
      "requires_items": [],
      "hints": {
        "difficulty": "hard"
      }
    }
  ]
}
```

Consequence ideas:

* HP like penalty if you add one later
* Reduced XP or item reward
* Forced alternative path

### 4.4 Puzzle Node

Purpose: Give structured choices that are not pure stat gates.

**Template**

* Type: `"puzzle"`
* Often uses Focus
* Choices represent different strategies rather than obvious right or wrong

**Example Node**

```json
{
  "node_id": "archive-lock-4",
  "type": "puzzle",
  "title": "Archive Lock",
  "description": "A vault of compressed memories waits behind a grid of shifting glyphs. Each glyph flickers between three states as you watch.",
  "encounter_tags": ["puzzle", "memory"],
  "choices": [
    {
      "choice_id": "pattern-match",
      "label": "Track the glyphs and match the repeating pattern",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal"
      }
    },
    {
      "choice_id": "brute-sequence",
      "label": "Force a sequence using raw glitch energy",
      "requires_stats": ["glitch_control"],
      "requires_items": [],
      "hints": {
        "difficulty": "hard"
      }
    },
    {
      "choice_id": "mark-and-leave",
      "label": "Mark the lock and move on for now",
      "requires_stats": [],
      "requires_items": [],
      "hints": {
        "difficulty": "easy"
      }
    }
  ]
}
```

Puzzle nodes can reward planning: the safe choice may give low XP with low risk, while the risky choice can lead to higher rewards and stronger failures.

### 4.5 Social Node

Purpose: Allow interaction with agents of the shard.

**Template**

* Type: `"social"`
* Use Resolve and Focus
* Include at least one choice that reflects the Archivist Orders in some way

**Example Node**

```json
{
  "node_id": "echo-broker-5",
  "type": "social",
  "title": "Echo Broker",
  "description": "A masked figure stands unstuck from time, shifting between years as they speak. Their stall is lined with bottled voices from other shards.",
  "encounter_tags": ["social", "trader"],
  "choices": [
    {
      "choice_id": "negotiate-trade",
      "label": "Negotiate a trade using archived leverage",
      "requires_stats": ["resolve"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal"
      }
    },
    {
      "choice_id": "analyze-voices",
      "label": "Analyze the bottled voices for hidden data",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal"
      }
    },
    {
      "choice_id": "order-invoke",
      "label": "Invoke your Order and request privileged access",
      "requires_stats": [],
      "requires_items": [],
      "hints": {
        "difficulty": "unknown"
      }
    }
  ]
}
```

The backend can tailor result text slightly by Order here.

### 4.6 Boss Node

Purpose: Provide a climax and strong final result.

**Template**

* Type: `"boss"`
* Multi stat checks or multi step resolution
* Payoff in narration and rewards

**Example Node**

```json
{
  "node_id": "shard-heart-7",
  "type": "boss",
  "title": "Shard Heart",
  "description": "At the center of the shard, a knot of code and memory pulses with unstable light. Threads of past events curl outward, seeking anchors.",
  "encounter_tags": ["boss", "glitch", "memory"],
  "choices": [
    {
      "choice_id": "stabilize-core",
      "label": "Stabilize the heart and preserve the shard",
      "requires_stats": ["focus", "glitch_control"],
      "requires_items": [],
      "hints": {
        "difficulty": "hard"
      }
    },
    {
      "choice_id": "rewrite-core",
      "label": "Rewrite the heart and free the trapped events",
      "requires_stats": ["resolve", "glitch_control"],
      "requires_items": [],
      "hints": {
        "difficulty": "hard"
      }
    },
    {
      "choice_id": "extract-fragments",
      "label": "Extract key fragments and abandon the rest",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal"
      }
    }
  ]
}
```

Boss nodes are where Alignments and global story hooks can appear in narration and backend logic.

---

## 5. Tags and Taxonomy

Tags help the backend select content and help analytics.

### 5.1 Shard Context Tags

Use one primary setting tag per node:

* `market`
* `backstreets`
* `grid`
* `tower`
* `station`
* `archive-vault`

### 5.2 Layer Tags

Map to Origin Layers when relevant:

* `layer0-prime`
* `layer1-civic`
* `layer2-dream`
* `layer3-walled`
* `layer4-lost`

Use these when a node strongly ties to a layer. Nodes can be layer neutral.

### 5.3 Gameplay Tags

Common tags:

* `intro`, `outro`
* `challenge`, `hazard`, `puzzle`, `social`, `boss`
* `focus`, `resolve`, `glitch` (for primary stat use)
* `risk-low`, `risk-med`, `risk-high`
* `event-season1` (season specific)

Use no more than 5 tags per node.

---

## 6. Difficulty and Hints

### 6.1 Difficulty Labels

Use one of:

* `easy`
* `normal`
* `hard`
* `extreme`
* `unknown` (for surprise heavy choices)

These labels inform the player but do not show exact numbers.

### 6.2 Writing Hint Text

`hints` is system level metadata. If you also show hint content in the UI, keep it short:

* "Low risk, low reward"
* "High risk, rare rewards possible"
* "Safer path that preserves stability"

Hint text should never spoil the exact stat check but can suggest which stat matters.

---

## 7. Writing Results and Narration

Each choice needs result text for at least three cases:

* Success
* Partial success
* Failure

### 7.1 Success Narration

Characteristics:

* Confirm the action worked
* Show one clear effect and hint at a second
* Tie the effect to the Archivist role or traits when possible

Example:

> "Your lens traces the stable signal and splits it into three paths. You find a clean branch with uncorrupted data and mark it for extraction."

### 7.2 Partial Success Narration

Characteristics:

* Show that the action mostly worked
* Include a tradeoff
* Keep tone neutral, not punishing

Example:

> "You lock onto the signal long enough to capture a partial stream. The rest compresses into noise, but you hold onto a usable fragment."

### 7.3 Failure Narration

Characteristics:

* Clear outcome and consequence
* Do not shame the player
* Keep door open for recovery later in the run

Example:

> "The signal jumps out of phase faster than you expect. Your readings flood with static and you lose any trace of the original pattern."

### 7.4 Length Guidelines

* One or two sentences for most results
* Three sentences only for boss or milestone nodes

---

## 8. Short Run Example

This example shows a simple three node run outline as content reference.

1. `market-entry-1` (story)
2. `signal-branch-2` (challenge, Focus or Glitch Control)
3. `shard-heart-7` (boss, final choice)

High level flow:

* Intro highlights frozen market
* Challenge forces player to choose between safe stable scan or risky unstable ride
* Boss node offers preserve, rewrite, or extract choices

Narration should:

* Reference the player Order occasionally
* Reflect the outcome of prior nodes lightly (for example more instability if risky choices were taken)
* End with a line that feels like a complete moment but also hints at the wider Archive

---

## 9. Do and Do Not

### 9.1 Do

* Keep text concise and specific
* Use consistent digital metaphors (signal, shard, thread, memory, echo)
* Connect choices to traits and stats from `GAME_DESIGN.md`
* Use stat appropriate language

  * Focus nodes use observation, pattern, analysis
  * Resolve nodes use pressure, strain, commitment
  * Glitch nodes use phase, distortion, instability

### 9.2 Do Not

* Introduce new hard canon that contradicts core documents without discussion
* Add explicit real world brands or politics
* Lean on meta commentary that breaks immersion

---

## 10. Workflow and Review

* Draft nodes in a simple JSON file or structured document
* Include:

  * Node definition
  * Intended stat checks
  * Three result lines per choice
* Submit content for review with:

  * Node type
  * Difficulty notes
  * Any special story hooks

Changes to existing nodes should be tracked with comments in the content repo and version tags when major story beats are altered.