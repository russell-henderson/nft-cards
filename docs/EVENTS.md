This plan is solid and consistent with the earlier Season 1 spec. There is one small tension: you want max 5 tags per node, but also want `event-season1` on all nodes. To stay within 5, the clean approach is:

* Use tags: `[layer, theme, risk, pacing_or_special, "event-season1"]`
* Do not duplicate the node `type` as a tag, since `type` already exists as a field.

Below are full JSON files for **Step 1: the 3 intro nodes**, following your plan and schema. You can drop these into `content/nodes/` and use them as canonical templates for the rest.

---

### `content/nodes/intro_lost_signal.json`

```json
{
  "node_id": "intro_lost_signal",
  "type": "story",
  "title": "Lost Signal",
  "description": "You sync to a street level broadcast tower on the edge of Rhea City as the Spire begins to flicker. The news feed sounds normal at first, but a faint second voice rides under the anchor, like an echo from a different channel that should not exist.",
  "encounter_tags": [
    "surface",
    "signal",
    "risk-low",
    "intro",
    "event-season1"
  ],
  "choices": [
    {
      "choice_id": "listen_broadcast",
      "label": "Focus on the broadcast audio and listen for hidden artifacts.",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "easy",
        "primary_stats": ["focus"],
        "risk": "low"
      },
      "results": {
        "success": "You isolate the buried channel and freeze a clean segment of the phantom voice. It speaks coordinates that do not appear on any public map, and your Archivist tags them as a priority lead.",
        "partial_success": "You catch fragments of the phantom voice, enough to confirm that it is not simple interference. The coordinates are incomplete, but you log the anomaly for later reconstruction.",
        "failure": "You amplify the wrong frequencies and drown the phantom channel in static. The broadcast continues untouched while the hidden voice slips away, leaving only a vague sense of something important missed."
      }
    },
    {
      "choice_id": "scan_metadata",
      "label": "Scan the stream metadata and routing path for anomalies.",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "easy",
        "primary_stats": ["focus"],
        "risk": "low"
      },
      "results": {
        "success": "You trace a subtle routing detour that loops the broadcast through a maintenance subnet before it reaches the city. Someone slipped an extra hop into the path, and you record the subnet signature.",
        "partial_success": "You confirm that the broadcast takes an unusual route, but the exact maintenance node remains fuzzy. You store a blurred routing map that will still help anchor later traces.",
        "failure": "The metadata returns as a dense block of conflicting timestamps and spoofed origins. You flag the route as corrupted and move on without a clear sense of where the diversion occurred."
      }
    },
    {
      "choice_id": "request_deeper_layers",
      "label": "Ignore surface noise and request access to deeper archive layers.",
      "requires_stats": [],
      "requires_items": [],
      "hints": {
        "difficulty": "easy",
        "primary_stats": [],
        "risk": "low"
      },
      "results": {
        "success": "You treat the surface feed as disposable and pull a priority channel to the city’s internal archives. Access is granted, and you are handed a stack of deeper records at the cost of abandoning this first anomaly.",
        "partial_success": "You gain partial access to deeper records while the broadcast continues in the background. The system warns that some shallow anomalies may be lost if you do not bookmark them quickly.",
        "failure": "Your request for deeper access collides with ongoing maintenance and is throttled. You lose valuable time while the broadcast finishes, and by the time approval arrives, the moment has passed."
      }
    }
  ]
}
```

---

### `content/nodes/intro_echoes_in_glass.json`

```json
{
  "node_id": "intro_echoes_in_glass",
  "type": "story",
  "title": "Echoes in Glass",
  "description": "You pivot into mirrored shop cameras across the Neon District, watching citizens as the Spire flickers above them. Reflections in fractured glass catch tiny details the main feeds miss, each pane holding a different angle on the same anxious moment.",
  "encounter_tags": [
    "neon-district",
    "memory",
    "risk-low",
    "intro",
    "event-season1"
  ],
  "choices": [
    {
      "choice_id": "follow_family",
      "label": "Track a single family as they move through the streets under the Spire.",
      "requires_stats": ["resolve"],
      "requires_items": [],
      "hints": {
        "difficulty": "easy",
        "primary_stats": ["resolve"],
        "risk": "low"
      },
      "results": {
        "success": "You follow the family from storefront to transit stop, watching their faces shift from curiosity to fear as the sky brightens. Their routine becomes a clear emotional thread that humanizes the timeline you are reconstructing.",
        "partial_success": "You keep hold of the family in most cameras, but lose them at a crowded intersection. Their reactions are clipped, yet you retain enough to show how the signal felt at street level.",
        "failure": "You lose the family almost immediately in the glare and crowd noise. Their story dissolves into anonymous silhouettes, leaving only impersonal stats to mark the growing unease."
      }
    },
    {
      "choice_id": "scan_crowds",
      "label": "Scan crowd reactions across dozens of reflections at once.",
      "requires_stats": ["focus", "link_capacity"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal",
        "primary_stats": ["focus", "link_capacity"],
        "risk": "med"
      },
      "results": {
        "success": "You fan your attention across dozens of mirrored views, charting facial tension and movement patterns as the Spire flares. A clear moment emerges where the crowd shifts from fascination to instinctive flight.",
        "partial_success": "You capture broad patterns in the crowd but lose fine detail. The data shows a clear spike in agitation, yet individual stories blur together into a single line on a graph.",
        "failure": "The sheer number of feeds overwhelms your perception and desynchronizes your focus. The crowd becomes a static storm of pixels, and your logs record only noise and dropped frames."
      }
    },
    {
      "choice_id": "inspect_devices",
      "label": "Look for personal devices that react differently to the Spire flicker.",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "easy",
        "primary_stats": ["focus"],
        "risk": "low"
      },
      "results": {
        "success": "You zoom into screens and headsets reflected in store windows and see some devices glitch before the sky does. A handful of units show the corrupted pattern early, hinting that the signal reached the city through private channels first.",
        "partial_success": "You spot a few devices flickering out of sync with the sky, but cannot confirm whether the glitch is signal related or simple hardware failure. You still flag these models as suspicious endpoints.",
        "failure": "Every device you inspect appears to fail in its own way. Without a stable reference, you log the anomalies as inconclusive noise and risk overlooking the real point of entry."
      }
    }
  ]
}
```

---

### `content/nodes/intro_trace_route.json`

```json
{
  "node_id": "intro_trace_route",
  "type": "story",
  "title": "Trace Route",
  "description": "You follow the corrupted packets into the city’s maintenance subnets and watch the signal fork. One branch winds toward civic infrastructure while another dives into private encrypted meshes, each path promising a different version of what the Spire really did.",
  "encounter_tags": [
    "subnet",
    "signal",
    "risk-med",
    "rising",
    "event-season1"
  ],
  "choices": [
    {
      "choice_id": "follow_civic_route",
      "label": "Follow the public civic routing path into infrastructure logs.",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal",
        "primary_stats": ["focus"],
        "risk": "med"
      },
      "results": {
        "success": "You lock onto the civic branch and uncover how traffic signals, transit lines, and emergency channels all shifted in unison. The city itself looks like it tried to soften the impact of the coming collapse.",
        "partial_success": "You piece together enough civic logs to show that systems reacted to the signal, but key intervals are missing. The record hints at coordinated intervention without proving who drove it.",
        "failure": "The civic route collapses into permission errors and scrubbed records. You are left with only a redacted skeleton that says something happened, but not what or why."
      }
    },
    {
      "choice_id": "follow_private_route",
      "label": "Follow the encrypted private routing path into hidden meshes.",
      "requires_stats": ["focus", "link_capacity"],
      "requires_items": [],
      "hints": {
        "difficulty": "normal",
        "primary_stats": ["focus", "link_capacity"],
        "risk": "med"
      },
      "results": {
        "success": "You ride the encrypted branch into private boardrooms and unlisted servers, finding quiet messages that anticipate the Spire event. Someone with access knew the signal was coming and tried to prepare in secret.",
        "partial_success": "You get partial traces into private networks and see frantic activity, but most payloads remain unreadable. The pattern implies foreknowledge without revealing names or motives.",
        "failure": "Encryption handshakes fall out of sync and shut you out. The private route seals behind you, leaving only the civic path as a reliable line of inquiry."
      }
    },
    {
      "choice_id": "split_attention",
      "label": "Split your Archivist across both branches at once.",
      "requires_stats": ["link_capacity", "glitch_control"],
      "requires_items": [],
      "hints": {
        "difficulty": "hard",
        "primary_stats": ["link_capacity", "glitch_control"],
        "risk": "high"
      },
      "results": {
        "success": "You mirror yourself across both routes, juggling civic logs and private meshes without dropping a frame. The combined view shows a city reacting in public while a smaller circle pulls hidden levers behind the scenes.",
        "partial_success": "You keep both branches alive but at a cost. The split attention leaves gaps in each record, enough for a composite narrative but not enough to silence future doubt.",
        "failure": "The split destabilizes your signal and triggers protective throttling. Both branches degrade into partial snapshots, and you retreat with a headache of half formed theories instead of a solid lead."
      }
    }
  ]
}
```

---

If you want, next step can be either:

* Generate JSON for the **10 challenge nodes** using this exact structure, or
* Extract a **generic JSON template** (with comments) that you can reuse for all remaining nodes and feed directly to Cursor as a pattern.
