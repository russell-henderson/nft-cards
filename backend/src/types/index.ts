export interface Player {
  id: string;
  walletAddress: string;
  createdAt: Date;
  lastSeenAt: Date;
  accountLevel: number;
  accountXp: number;
}

export interface ArchivistProfile {
  id: string;
  walletAddress: string;
  tokenId: string;
  level: number;
  xp: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Run {
  id: string;
  walletAddress: string;
  tokenId: string;
  seed: string;
  state: "in_progress" | "completed" | "abandoned";
  outcome?: "success" | "failure" | "partial_success";
  score?: number;
  durationSeconds?: number;
  startedAt: Date;
  endedAt?: Date;
}

export interface Item {
  id: string;
  walletAddress: string;
  itemType: string;
  name: string;
  rarity: string;
  quantity: number;
  metadataJson?: string;
  equippedOn?: string;
  slot?: string;
  createdAt: Date;
}

export interface Node {
  node_id: string;
  type: "story" | "challenge" | "hazard" | "puzzle" | "social" | "boss";
  title: string;
  description: string;
  encounter_tags: string[];
  choices: Choice[];
}

export interface Choice {
  choice_id: string;
  label: string;
  requires_stats?: string[];
  requires_items?: string[];
  hints?: {
    difficulty?: "easy" | "normal" | "hard" | "extreme" | "unknown";
  };
  results?: {
    success?: string;
    partial_success?: string;
    failure?: string;
  };
}

export interface StatCheck {
  stat: "focus" | "resolve" | "glitch_control";
  value: number;
  difficulty: number;
  passed: boolean;
}

export interface NodeResult {
  node_id: string;
  choice_id: string;
  result: "success" | "partial_success" | "failure";
  stat_checks?: StatCheck[];
  narration: string;
}

export interface ArchivistStats {
  focus: number;
  resolve: number;
  glitch_control: number;
  link_capacity: number;
}

export interface ArchivistTraits {
  order: string;
  role: string;
  origin_layer: string;
  primary_artifact: string;
  glitch_level: string;
  alignment: string;
}

