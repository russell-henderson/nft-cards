Here is a concrete Season 1 content map with a full scenario, difficulty bands, tags, and a catalog of 23 nodes you can turn into JSON.

You can treat this as the blueprint for `content/nodes/season1_*`.

---

## Season 1 scenario overview

**Season 1 title**
Static in the Spire

**Premise**
Rhea City collapsed years ago when its central broadcast Spire began emitting corrupted signals that rewrote memories. The Archives captured fragments of what happened but never a full timeline. In Season 1, Archivists descend through digital layers of the city to reconstruct the last twelve hours before the Spire failure.

The player:

1. Syncs with an initial shard and learns that the Spire behaved strangely just before the Collapse.
2. Tracks the corrupted signal path from public networks into hidden subnets and forgotten maintenance tunnels.
3. Faces hazards and glitches that try to overwrite their Archivist’s own memory.
4. Confronts the Spire’s core logic, which reveals that the signal was triggered deliberately as a containment measure, not an accident.
5. Decides whether to preserve that narrative, rewrite it, or hide it.

---

## Difficulty bands

You can translate these into DC numbers in the backend.

* Story: DC 8 to 10, low risk, mostly exposition.
* Easy: DC 10 to 12, failure has mild consequences, good for early runs.
* Normal: DC 12 to 14, mixed outcomes, main band for Season 1.
* Hard: DC 14 to 16, failure can cause heavy glitch or lost rewards.
* Very Hard: DC 16 to 18, reserved for boss nodes and high risk paths.

---

## Tag taxonomy for Season 1

Use these tags for `encounter_tags` in node JSON.

**Layers**

* `LAYER_SURFACE`
* `LAYER_NEON_DISTRICT`
* `LAYER_SUBNET`
* `LAYER_UNDERCITY`
* `LAYER_SPIRE_CORE`

**Themes**

* `THEME_MEMORY`
* `THEME_CONSPIRACY`
* `THEME_SIGNAL`
* `THEME_RESISTANCE`
* `THEME_SACRIFICE`

**Stat focus**

* `STAT_FOCUS`
* `STAT_RESOLVE`
* `STAT_GLITCH_CONTROL`
* `STAT_LINK_CAPACITY`

**Risk and pacing**

* `RISK_LOW`
* `RISK_MEDIUM`
* `RISK_HIGH`
* `PACING_INTRO`
* `PACING_RISING`
* `PACING_TURNING_POINT`
* `PACING_CLIMAX`
* `PACING_EPILOGUE`

**Special**

* `NODE_INTRO`
* `NODE_BOSS`
* `NODE_SOCIAL`
* `NODE_HAZARD`
* `NODE_PUZZLE`
* `NODE_KEY_SHARD` (nodes that hold critical narrative beats)

---

## Node catalog for Season 1

23 nodes total

* Intro or story: 3
* Challenge: 10
* Hazard or puzzle: 5
* Social: 3
* Boss: 2

Think of this as the “intended” arc. The run generator can still remix them, but it should strongly favor an order that roughly follows:

Intro chain → mid tier challenges and social encounters → hazards and puzzles → boss 1 → escalation → boss 2 or epilogue.

### 1. Intro and story nodes

#### 1. `intro_lost_signal`

* Type: `story`
* Role in arc: Opening node, required first node for Season 1 runs.
* Difficulty: Story
* Primary stats: none, maybe light Focus check for optional details.
* Tags:

  * `LAYER_SURFACE`, `THEME_SIGNAL`, `PACING_INTRO`, `NODE_INTRO`, `RISK_LOW`
* Premise:
  The Archivist syncs to a street level sensor in Rhea City and catches the last clean broadcast before the Spire glitches. Citizens remark on faint audio artifacts in the background.
* Key choices (high level):

  * Focus on the broadcast itself, listen for anomalies.
  * Scan the metadata and routing path.
  * Ignore surface noise and jump to deeper logs.

#### 2. `intro_echoes_in_glass`

* Type: `story`
* Role: follow up intro, clarifies emotional stakes.
* Difficulty: Story
* Tags:

  * `LAYER_NEON_DISTRICT`, `THEME_MEMORY`, `PACING_INTRO`, `RISK_LOW`
* Premise:
  Archivist taps into mirrored shop cameras that capture people reacting to the strange Spire flicker. Flashback like glimpses show confusion, awe, and fear.
* Choices:

  * Track a single family or person through the footage.
  * Scan crowds for unusual behavior.
  * Look for devices reacting differently to the signal.

#### 3. `intro_trace_route`

* Type: `story`
* Role: last intro, hands off to main investigation.
* Difficulty: Easy (first real checks)
* Primary stats: Focus and Link Capacity.
* Tags:

  * `LAYER_SUBNET`, `THEME_SIGNAL`, `PACING_RISING`, `NODE_KEY_SHARD`, `RISK_MEDIUM`
* Premise:
  You trace the corrupted packet path into maintenance subnets and see it splitting into mirrored routes. One path leads toward civic infrastructure, another toward private encrypted channels.
* Choices:

  * Follow public civic routing first.
  * Follow encrypted private routing.
  * Split attention and mirror part of your Archivist across both.

---

### 2. Challenge nodes

These are the main tests of stats and decisions.

#### 4. `challenge_civic_overload`

* Type: `challenge`
* Difficulty: Normal
* Primary stats: Focus, Glitch Control
* Tags:

  * `LAYER_SUBNET`, `THEME_SIGNAL`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  Civic sensors begin to echo the corrupted signal back at you, creating loops that risk overloading your Archivist.
* Checks:

  * Focus to isolate the original pattern.
  * Glitch Control to dampen feedback loops.

#### 5. `challenge_subway_reflections`

* Type: `challenge`
* Difficulty: Normal
* Primary stats: Resolve, Focus
* Tags:

  * `LAYER_UNDERCITY`, `THEME_MEMORY`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  In underground transit camera feeds, you see old arguments replaying and merging with the Spire signal, tempting you to rewrite them.
* Checks:

  * Resist altering recorded memories.
  * Focus to tag and map them instead.

#### 6. `challenge_resistance_broadcast`

* Type: `challenge`
* Difficulty: Normal to Hard
* Primary stats: Link Capacity, Focus
* Tags:

  * `LAYER_NEON_DISTRICT`, `THEME_RESISTANCE`, `RISK_HIGH`, `PACING_TURNING_POINT`, `NODE_KEY_SHARD`
* Premise:
  A guerrilla station hijacked the Spire minutes before the Collapse. Their encrypted feed is partially intact.
* Checks:

  * Link Capacity to hold multiple channels of their message at once.
  * Focus to reconstruct a coherent manifesto.
* Outcomes:

  * Success reveals that they were trying to contain something worse.
  * Failure mislabels them as the cause of the Collapse.

#### 7. `challenge_memory_quarantine`

* Type: `challenge`
* Difficulty: Hard
* Primary stats: Glitch Control, Resolve
* Tags:

  * `LAYER_SUBNET`, `THEME_CORRUPTION`, `RISK_HIGH`, `PACING_TURNING_POINT`
* Premise:
  You encounter a memory quarantine node that refuses to open without trading part of your own Archivist’s memory.
* Checks:

  * Glitch Control to bypass quarantine safely.
  * Resolve to decide whether to sacrifice a minor trait for access.

#### 8. `challenge_corporate_logs`

* Type: `challenge`
* Difficulty: Normal
* Primary stats: Focus, Link Capacity
* Tags:

  * `LAYER_NEON_DISTRICT`, `THEME_CONSPIRACY`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  Corporate network logs show unusual access to the Spire maintenance interface from a private boardroom.
* Checks:

  * Focus to reconstruct timelines.
  * Link Capacity to correlate logs from multiple companies.

#### 9. `challenge_signal_simulation`

* Type: `challenge`
* Difficulty: Hard
* Primary stats: Focus, Glitch Control
* Tags:

  * `LAYER_SUBNET`, `THEME_SIGNAL`, `RISK_HIGH`, `PACING_TURNING_POINT`, `NODE_KEY_SHARD`
* Premise:
  You simulate the triggering of the Spire signal in a sandboxed environment to see what it was meant to do.
* Checks:

  * Focus to configure an accurate model.
  * Glitch Control to keep the simulation from leaking into real archives.

#### 10. `challenge_undercity_courier`

* Type: `challenge`
* Difficulty: Easy to Normal
* Primary stats: Resolve, Link Capacity
* Tags:

  * `LAYER_UNDERCITY`, `THEME_RESISTANCE`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  A physical courier in the Undercity carried a hardware key that interacted with the Spire just before the signal. You must reconstruct their route from scattered feeds.
* Checks:

  * Resolve to stick with incomplete evidence.
  * Link Capacity to cross reference multiple low grade sensors.

#### 11. `challenge_archive_mislabel`

* Type: `challenge`
* Difficulty: Normal
* Primary stats: Focus, Resolve
* Tags:

  * `LAYER_SURFACE`, `THEME_MEMORY`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  Some past Archivist misclassified part of this timeline. You can either preserve their work or flag it as suspect.
* Checks:

  * Focus to find contradictions in the labeling.
  * Resolve to change a colleague’s record.

#### 12. `challenge_civic_vote_feed`

* Type: `challenge`
* Difficulty: Normal
* Primary stats: Resolve, Focus
* Tags:

  * `LAYER_NEON_DISTRICT`, `THEME_CONSPIRACY`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  A civic vote feed shows changes in public opinion minutes before the Collapse. You must decide whether to mark this as manipulated by the signal.
* Checks:

  * Resolve to mark uncomfortable truths.
  * Focus to show that the shift aligns with the Spire spike.

#### 13. `challenge_rewrite_offer`

* Type: `challenge`
* Difficulty: Hard
* Primary stats: Resolve, Glitch Control
* Tags:

  * `LAYER_SUBNET`, `THEME_SACRIFICE`, `RISK_HIGH`, `PACING_TURNING_POINT`
* Premise:
  The system offers a shortcut: rewrite one key event to make the narrative clean and heroic, at the cost of accuracy.
* Checks:

  * Resolve to refuse an easy story.
  * Glitch Control to safely test a partial rewrite.

---

### 3. Hazard and puzzle nodes

#### 14. `hazard_feedback_storm`

* Type: `hazard`
* Difficulty: Normal to Hard
* Primary stats: Glitch Control
* Tags:

  * `LAYER_SUBNET`, `THEME_SIGNAL`, `RISK_HIGH`, `NODE_HAZARD`, `PACING_RISING`
* Premise:
  A feedback storm of repeated frames and audio loops threatens to desync your Archivist.
* Choices:

  * Cut connection early and lose some data.
  * Ride the storm for higher reward with high risk.

#### 15. `hazard_identity_bleed`

* Type: `hazard`
* Difficulty: Hard
* Primary stats: Resolve, Glitch Control
* Tags:

  * `LAYER_UNDERCITY`, `THEME_MEMORY`, `RISK_HIGH`, `NODE_HAZARD`, `PACING_TURNING_POINT`
* Premise:
  Stored identities in the Archives bleed into your own, whispering advice or demands.
* Outcomes:

  * Success keeps your identity stable and grants insight.
  * Failure causes a temporary debuff or future disadvantage in the run.

#### 16. `puzzle_signal_cipher`

* Type: `puzzle`
* Difficulty: Normal
* Primary stats: Focus
* Tags:

  * `LAYER_SUBNET`, `THEME_SIGNAL`, `NODE_PUZZLE`, `RISK_MEDIUM`
* Premise:
  A repeating motif in the signal hides a numeric or symbolic cipher that reveals a location marker.

#### 17. `puzzle_layer_shift`

* Type: `puzzle`
* Difficulty: Easy to Normal
* Primary stats: Focus, Link Capacity
* Tags:

  * `LAYER_NEON_DISTRICT`, `THEME_MEMORY`, `NODE_PUZZLE`, `RISK_LOW`
* Premise:
  You must align multiple layers of a city map to reveal where the Spire’s beam first deviated.

#### 18. `hazard_failing_uplink`

* Type: `hazard`
* Difficulty: Normal
* Primary stats: Link Capacity
* Tags:

  * `LAYER_SPIRE_CORE`, `THEME_SIGNAL`, `RISK_HIGH`, `NODE_HAZARD`, `PACING_CLIMAX`
* Premise:
  Near the Spire core, your uplink strength drops. A bad roll here might end the run early.

---

### 4. Social nodes

These involve conversations or negotiations with recorded entities or semi autonomous agents.

#### 19. `social_old_archivist_log`

* Type: `social`
* Difficulty: Easy
* Primary stats: Resolve
* Tags:

  * `LAYER_SURFACE`, `THEME_MEMORY`, `NODE_SOCIAL`, `RISK_LOW`, `PACING_RISING`
* Premise:
  You access a log left by a previous Archivist that questioned the official story.

#### 20. `social_resistance_contact`

* Type: `social`
* Difficulty: Normal
* Primary stats: Resolve, Focus
* Tags:

  * `LAYER_UNDERCITY`, `THEME_RESISTANCE`, `NODE_SOCIAL`, `RISK_MEDIUM`, `PACING_RISING`
* Premise:
  A semi autonomous profile of a resistance organizer will only share their perspective if you prove you are not rewriting them to fit a narrative.

#### 21. `social_spire_caretaker_ai`

* Type: `social`
* Difficulty: Hard
* Primary stats: Focus, Resolve
* Tags:

  * `LAYER_SPIRE_CORE`, `THEME_CONSPIRACY`, `NODE_SOCIAL`, `RISK_HIGH`, `PACING_CLIMAX`, `NODE_KEY_SHARD`
* Premise:
  An old caretaker AI for the Spire claims that the signal was a last resort safety measure. Your choices determine how much of that claim goes into the final record.

---

### 5. Boss nodes

These are major climactic beats with higher DC and strong narrative.

#### 22. `boss_spire_failsafe`

* Type: `boss`
* Difficulty: Very Hard
* Primary stats: Focus, Glitch Control, Resolve
* Tags:

  * `LAYER_SPIRE_CORE`, `THEME_SACRIFICE`, `THEME_SIGNAL`, `NODE_BOSS`, `PACING_CLIMAX`, `RISK_HIGH`, `NODE_KEY_SHARD`
* Premise:
  You confront the Spire’s failsafe logic that actually fired the signal. It asks whether you will preserve its version of events, which paints the collapse as a necessary sacrifice to stop a mind wide infection.
* Outcomes:

  * Full success yields a detailed but bleak truth and high XP and rare items.
  * Partial success yields a fragmented record that leaves room for doubt.
  * Failure locks key data and may brand this Archivist as unreliable.

#### 23. `boss_public_record_vote`

* Type: `boss`
* Difficulty: Hard to Very Hard
* Primary stats: Resolve, Focus
* Tags:

  * `LAYER_NEON_DISTRICT`, `THEME_SACRIFICE`, `THEME_CONSPIRACY`, `NODE_BOSS`, `PACING_EPILOGUE`, `NODE_KEY_SHARD`
* Premise:
  At the end, you must decide what goes into the public Archive: the harsh full truth, a softened narrative that protects some reputations, or a redacted version that hides the failsafe entirely.
* Outcomes:

  * Choice here can set flags that affect later seasons and may grant special badges or long term modifiers.
