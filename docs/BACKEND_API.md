Here is `BACKEND_API.md` ready to drop into the repo.

````markdown
---
Version: 1.0.0
Last Updated: 2025-11-18
Status: Draft
Owner: Russell Henderson
---

# BACKEND_API.md  
## Neon Archivists: Archive Runs Backend API

---

## 1. Overview

### 1.1 Purpose

This document defines the HTTP API for the Archive Runs backend.

The backend:

- Authenticates players by wallet address using signed messages  
- Verifies ownership of Neon Archivist NFTs on Base  
- Runs the Archive Runs game loop (start run, process choices, end run)  
- Tracks XP, levels, items, and basic statistics per player and per Archivist  

### 1.2 Scope

This API is designed for:

- The official Neon Archivists web client  
- Internal tooling and dashboards  
- Future partner integrations that need profile or run data

Smart contract interfaces and on chain details are covered in `ARCHITECTURE.md`. Product level behavior and user goals are described in `PRD.md`.

---

## 2. API Conventions

### 2.1 Base URL and Versioning

Base path for all endpoints:

- Production: `https://api.neonarchivists.xyz/api/v1`  
- Staging: `https://staging-api.neonarchivists.xyz/api/v1`  

All paths in this document assume the `/api/v1` prefix.

Example  
`GET /api/v1/profile`

### 2.2 Content Type

- Requests: `Content-Type: application/json`  
- Responses: `Content-Type: application/json; charset=utf-8`

### 2.3 Authentication

Authentication uses:

1. Wallet signature based login  
2. Short lived bearer token (JWT or similar)

Headers:

```text
Authorization: Bearer <access_token>
````

Public endpoints that do not require authentication are explicitly marked.

### 2.4 Errors

Errors always return a non 2xx HTTP status code and a JSON body with a standard shape.

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable message",
    "details": {
      "field": "optional structured info"
    }
  }
}
```

Example codes:

* `AUTH_INVALID_SIGNATURE`
* `AUTH_EXPIRED_TOKEN`
* `RUN_NOT_FOUND`
* `RUN_INVALID_STATE`
* `OWNERSHIP_CHECK_FAILED`
* `RATE_LIMITED`
* `VALIDATION_ERROR`
* `INTERNAL_ERROR`

### 2.5 Rate Limiting

The backend may rate limit abusive clients and return:

* Status: `429 Too Many Requests`
* Headers: `Retry-After: <seconds>`

Body follows the standard error shape with code `RATE_LIMITED`.

---

## 3. Authentication Flow

Authentication is a two step process:

1. Get a nonce to sign
2. Send the signature to receive an access token

### 3.1 Get Nonce

**Endpoint**

`POST /auth/nonce`
Public.

**Purpose**

Issue a one time nonce for a given wallet address. The client will ask the wallet to sign a message that includes this nonce.

**Request**

```json
{
  "address": "0x1234...abcd"
}
```

* `address`

  * Required
  * String, EVM address in checksum or lower case

**Response 200**

```json
{
  "address": "0x1234...abcd",
  "nonce": "6db5d910-6b33-4ded-b92d-878aa440fea0",
  "message": "Sign this message to log in to Neon Archivists.\n\nNonce: 6db5d910-6b33-4ded-b92d-878aa440fea0\nExpires: 2025-11-18T18:20:00Z"
}
```

* `nonce`

  * Opaque unique value
  * Used to prevent replay attacks

* `message`

  * Exact string that the client must pass to the wallet for signing

The backend stores the nonce with an expiry time.

**Error Codes**

* `VALIDATION_ERROR` if address is invalid

### 3.2 Login

**Endpoint**

`POST /auth/login`
Public.

**Purpose**

Exchange a signed message for an access token.

**Request**

```json
{
  "address": "0x1234...abcd",
  "signature": "0xabcdef...",
  "nonce": "6db5d910-6b33-4ded-b92d-878aa440fea0"
}
```

* `address`

  * Required, EVM address
* `signature`

  * Required, hex encoded signature result from wallet
* `nonce`

  * Required, value previously returned from `/auth/nonce`

**Response 200**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "optional-or-null",
  "address": "0x1234...abcd"
}
```

* `access_token`

  * Short lived token used in `Authorization` header
* `expires_in`

  * Lifetime in seconds

If refresh tokens are used, a `POST /auth/refresh` endpoint can be added. For MVP it is acceptable to skip refresh tokens and require the user to sign again after expiry.

**Error Codes**

* `AUTH_INVALID_SIGNATURE` if signature does not match address and nonce
* `AUTH_NONCE_EXPIRED` if nonce expired
* `VALIDATION_ERROR` for malformed input

### 3.3 Logout (Optional)

**Endpoint**

`POST /auth/logout`
Requires authentication.

**Purpose**

Invalidate the current access token. For stateless JWT this may be a client side operation only. If server side token lists are used, this endpoint can mark the token as revoked.

**Request**

Empty body.

**Response 204**

No content.

---

## 4. Profile and Progression Endpoints

### 4.1 Get Profile

**Endpoint**

`GET /profile`
Requires authentication.

**Purpose**

Return a summary of the player and their Archivist profiles and basic stats.

**Response 200**

```json
{
  "player": {
    "address": "0x1234...abcd",
    "created_at": "2025-11-10T19:30:12Z",
    "last_seen_at": "2025-11-18T18:05:30Z",
    "account_level": 3,
    "account_xp": 1450
  },
  "archivists": [
    {
      "token_id": "4213",
      "level": 4,
      "xp": 730,
      "order": "Glitchweaver",
      "role": "Redactor",
      "origin_layer": "Layer 2: Dream Circuit",
      "alignment": "Experimentation",
      "stats": {
        "focus": 14,
        "resolve": 9,
        "glitch_control": 12,
        "link_capacity": 3
      },
      "last_run_at": "2025-11-18T17:12:02Z",
      "runs_played": 21
    }
  ],
  "recent_runs": [
    {
      "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
      "token_id": "4213",
      "outcome": "success",
      "score": 1280,
      "duration_seconds": 295,
      "started_at": "2025-11-18T17:07:05Z",
      "ended_at": "2025-11-18T17:12:00Z"
    }
  ],
  "items": [
    {
      "item_id": "e4103120-1b74-4bc6-a4eb-86f7b416df29",
      "item_type": "echo-lens-upgrade",
      "name": "Calibrated Echo Lens",
      "quantity": 1,
      "rarity": "rare"
    }
  ]
}
```

Notes:

* `archivists` list is based on on chain ownership but cached in the backend for faster reads
* The backend must periodically reconcile profiles with on chain data to handle transfers

**Error Codes**

* `AUTH_EXPIRED_TOKEN`
* `AUTH_INVALID_TOKEN`

### 4.2 Get Archivist Detail

**Endpoint**

`GET /archivists/{tokenId}`
Requires authentication.

**Purpose**

Return detailed information for a single Archivist owned by the player. Useful for drill down views and build screens.

**Path Parameters**

* `tokenId`

  * Required, string or integer token identifier

**Response 200**

```json
{
  "token_id": "4213",
  "owner_address": "0x1234...abcd",
  "level": 4,
  "xp": 730,
  "order": "Glitchweaver",
  "role": "Redactor",
  "origin_layer": "Layer 2: Dream Circuit",
  "alignment": "Experimentation",
  "primary_artifact": "Echo Lens",
  "glitch_level": "Phased",
  "stats": {
    "focus": 14,
    "resolve": 9,
    "glitch_control": 12,
    "link_capacity": 3
  },
  "equipped_items": [
    {
      "item_id": "e4103120-1b74-4bc6-a4eb-86f7b416df29",
      "slot": "artifact",
      "item_type": "echo-lens-upgrade",
      "name": "Calibrated Echo Lens",
      "rarity": "rare"
    }
  ],
  "recent_runs": [
    {
      "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
      "outcome": "success",
      "score": 1280,
      "ended_at": "2025-11-18T17:12:00Z"
    }
  ]
}
```

**Error Codes**

* `OWNERSHIP_CHECK_FAILED` if player does not own the token
* `ARCHIVIST_PROFILE_NOT_FOUND` if profile is missing and cannot be created

---

## 5. Runs API

### 5.1 Node and Choice Data Model

The game sends and receives self contained node and choice payloads.

**Node**

```json
{
  "node_id": "intro-1",
  "type": "story" ,
  "title": "Arrival in the Shard",
  "description": "You phase into a flickering street where billboards glitch between timelines.",
  "encounter_tags": ["intro", "low-risk"],
  "choices": [
    {
      "choice_id": "scan-environment",
      "label": "Scan the environment",
      "requires_stats": ["focus"],
      "requires_items": [],
      "hints": {
        "difficulty": "easy"
      }
    },
    {
      "choice_id": "push-forward",
      "label": "Push forward without scanning",
      "requires_stats": [],
      "requires_items": [],
      "hints": {
        "difficulty": "unknown"
      }
    }
  ]
}
```

**Summary**

```json
{
  "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
  "token_id": "4213",
  "outcome": "success",
  "score": 1280,
  "duration_seconds": 295,
  "nodes_visited": 7,
  "results": [
    {
      "node_id": "intro-1",
      "choice_id": "scan-environment",
      "result": "success"
    }
  ],
  "rewards": {
    "xp_gained": 80,
    "level_before": 3,
    "level_after": 4,
    "items_gained": [
      {
        "item_type": "data-fragment",
        "name": "Stable Fragment",
        "rarity": "uncommon",
        "quantity": 1
      }
    ]
  }
}
```

### 5.2 Start Run

**Endpoint**

`POST /runs/start`
Requires authentication.

**Purpose**

Create a new run for a chosen Archivist, verify ownership, generate the initial node.

**Request**

```json
{
  "token_id": "4213",
  "difficulty": "normal",
  "mode": "standard"
}
```

Fields:

* `token_id`

  * Required
  * String or integer
* `difficulty`

  * Optional, one of `easy`, `normal`, `hard`
* `mode`

  * Optional, one of `standard`, `demo`, `event`

For MVP only `difficulty: normal` and `mode: standard` need to be supported.

**Response 201**

```json
{
  "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
  "token_id": "4213",
  "state": "in_progress",
  "created_at": "2025-11-18T17:07:05Z",
  "node": {
    "node_id": "intro-1",
    "type": "story",
    "title": "Arrival in the Shard",
    "description": "You phase into a flickering street where billboards glitch between timelines.",
    "encounter_tags": ["intro", "low-risk"],
    "choices": [
      {
        "choice_id": "scan-environment",
        "label": "Scan the environment",
        "requires_stats": ["focus"],
        "requires_items": [],
        "hints": {
          "difficulty": "easy"
        }
      },
      {
        "choice_id": "push-forward",
        "label": "Push forward without scanning",
        "requires_stats": [],
        "requires_items": [],
        "hints": {
          "difficulty": "unknown"
        }
      }
    ]
  }
}
```

**Server side behavior**

* Verify that the authenticated address owns `token_id` on Base
* Ensure that there is no conflicting active run for this token and player
* Generate a random seed and store it in the `runs` table
* Build the first node based on Archivist traits, seed, and difficulty
* Persist initial run state

**Error Codes**

* `OWNERSHIP_CHECK_FAILED`
* `RUN_ALREADY_ACTIVE`
* `VALIDATION_ERROR`

### 5.3 Submit Choice

**Endpoint**

`POST /runs/choice`
Requires authentication.

**Purpose**

Advance a run by submitting a choice for the current node.

**Request**

```json
{
  "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
  "choice_id": "scan-environment"
}
```

**Response 200, if run continues**

```json
{
  "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
  "state": "in_progress",
  "node_result": {
    "node_id": "intro-1",
    "choice_id": "scan-environment",
    "result": "success",
    "stat_checks": [
      {
        "stat": "focus",
        "value": 14,
        "difficulty": 8,
        "passed": true
      }
    ],
    "narration": "Your lens sweeps the street and locks onto a hidden data seam."
  },
  "next_node": {
    "node_id": "junction-2",
    "type": "challenge",
    "title": "The Junction",
    "description": "Three alleys fork away, each with its own interference pattern.",
    "encounter_tags": ["routing"],
    "choices": [
      {
        "choice_id": "left-alley",
        "label": "Take the alley with stable signal",
        "requires_stats": [],
        "requires_items": []
      }
    ]
  }
}
```

**Response 200, if run ends**

```json
{
  "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
  "state": "completed",
  "node_result": {
    "node_id": "boss-7",
    "choice_id": "override-glitch",
    "result": "success",
    "stat_checks": [
      {
        "stat": "glitch_control",
        "value": 12,
        "difficulty": 11,
        "passed": true
      }
    ],
    "narration": "You ride the glitch to the edge of collapse, then snap it clean."
  },
  "summary": {
    "token_id": "4213",
    "outcome": "success",
    "score": 1280,
    "duration_seconds": 295,
    "nodes_visited": 7,
    "rewards": {
      "xp_gained": 80,
      "level_before": 3,
      "level_after": 4,
      "items_gained": [
        {
          "item_type": "data-fragment",
          "name": "Stable Fragment",
          "rarity": "uncommon",
          "quantity": 1
        }
      ]
    }
  }
}
```

**Server side behavior**

* Validate that run belongs to the authenticated address
* Validate that run is `in_progress` and not expired
* Validate that `choice_id` is valid for the current node
* Resolve checks and determine outcome
* Update run state in database
* If run completes:

  * Compute XP and items
  * Update `archivist_profiles` and `players`
  * Persist final summary

**Error Codes**

* `RUN_NOT_FOUND`
* `RUN_INVALID_STATE`
* `RUN_EXPIRED`
* `VALIDATION_ERROR`

### 5.4 Get Run

**Endpoint**

`GET /runs/{runId}`
Requires authentication.

**Purpose**

Retrieve the full state or summary of a run for display or debugging.

**Path Parameters**

* `runId`

  * Required, UUID string

**Query Parameters**

* `include_nodes` (optional, default `false`)

  * If `true`, return full node history

**Response 200**

```json
{
  "run_id": "c0e18454-7f68-4f0a-97b2-dc0c3fc14ebc",
  "token_id": "4213",
  "state": "completed",
  "created_at": "2025-11-18T17:07:05Z",
  "ended_at": "2025-11-18T17:12:00Z",
  "summary": {
    "outcome": "success",
    "score": 1280,
    "duration_seconds": 295,
    "nodes_visited": 7,
    "rewards": {
      "xp_gained": 80,
      "level_before": 3,
      "level_after": 4,
      "items_gained": [
        {
          "item_type": "data-fragment",
          "name": "Stable Fragment",
          "rarity": "uncommon",
          "quantity": 1
        }
      ]
    }
  },
  "nodes": [
    {
      "node_id": "intro-1",
      "choice_id": "scan-environment",
      "result": "success"
    }
  ]
}
```

If `include_nodes` is false, the `nodes` field may be omitted.

**Error Codes**

* `RUN_NOT_FOUND`
* `OWNERSHIP_CHECK_FAILED` if requester did not own the Archivist at run time and is not an admin

---

## 6. Items and Inventory

### 6.1 List Items

**Endpoint**

`GET /items`
Requires authentication.

**Purpose**

Return all items and relics owned by the player.

**Response 200**

```json
{
  "items": [
    {
      "item_id": "e4103120-1b74-4bc6-a4eb-86f7b416df29",
      "item_type": "echo-lens-upgrade",
      "name": "Calibrated Echo Lens",
      "rarity": "rare",
      "quantity": 1,
      "equipped_on": "4213",
      "slot": "artifact"
    }
  ]
}
```

### 6.2 Equip Item (Optional in MVP)

**Endpoint**

`POST /items/equip`
Requires authentication.

**Purpose**

Equip an item on a given Archivist.

**Request**

```json
{
  "item_id": "e4103120-1b74-4bc6-a4eb-86f7b416df29",
  "token_id": "4213",
  "slot": "artifact"
}
```

**Response 200**

```json
{
  "token_id": "4213",
  "equipped_items": [
    {
      "item_id": "e4103120-1b74-4bc6-a4eb-86f7b416df29",
      "slot": "artifact",
      "item_type": "echo-lens-upgrade",
      "name": "Calibrated Echo Lens",
      "rarity": "rare"
    }
  ]
}
```

**Error Codes**

* `ITEM_NOT_FOUND`
* `ARCHIVIST_PROFILE_NOT_FOUND`
* `ITEM_SLOT_INVALID`
* `OWNERSHIP_CHECK_FAILED`

This endpoint can be deferred to a later phase if MVP prefers fixed loadouts.

---

## 7. Admin and Maintenance Endpoints

Admin endpoints are not exposed to the public client and must be protected by admin authentication such as separate API keys, IP allowlists, or dedicated admin users.

Examples:

### 7.1 Force Complete Run

`POST /admin/runs/{runId}/force-complete`

Used to unblock stuck runs during development and early testing.

### 7.2 Award Item

`POST /admin/items/award`

Award special items for events or support actions.

```json
{
  "address": "0x1234...abcd",
  "item_type": "event-reward",
  "name": "Founders Beacon",
  "rarity": "legendary",
  "quantity": 1
}
```

These are implementation details and can be fully specified once the admin console and workflows are defined.

---

## 8. Security and Validation Rules

* All authenticated endpoints require a valid bearer token
* Player identity is always derived from the wallet address in the token, not from request body fields
* For any action involving a `token_id`, the backend must verify ownership on chain or from a trusted index cache that mirrors Base state
* Inputs are validated on type and range before processing
* Run IDs and item IDs are treated as opaque strings (UUID format recommended)

---

## 9. Versioning and Changes

* Backwards incompatible changes must increment the API version prefix (for example `/api/v2`)
* Additive changes, such as new optional fields or endpoints, can be made within the same version
* This document must update the front matter `Version` and `Last Updated` fields when changes are merged