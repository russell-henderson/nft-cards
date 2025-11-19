/**
 * Telemetry Service
 * 
 * Logs gameplay events for playtest analysis and game balance tuning.
 * Can be enabled/disabled via ENABLE_TELEMETRY environment variable.
 * 
 * Reference: @GAME_DESIGN.md section 8, @PLAYTEST_PLAN.md section 6
 */

import fs from 'fs';
import path from 'path';

interface TelemetryEvent {
  timestamp: string;
  eventType: string;
  data: Record<string, any>;
}

interface RunStartData {
  runId: string;
  tokenId?: string;
  mode: 'standard' | 'demo';
  walletAddress?: string;
}

interface RunCompleteData {
  runId: string;
  outcome: 'success' | 'partial_success' | 'failure';
  score: number;
  nodesVisited: number;
  xpGained: number;
  durationSeconds?: number;
}

interface NodeEncounterData {
  runId: string;
  nodeId: string;
  nodeType: string;
  outcome?: 'success' | 'partial_success' | 'failure';
  choiceId?: string;
}

interface StatCheckData {
  runId: string;
  stat: 'focus' | 'resolve' | 'glitch_control';
  value: number;
  difficulty: number;
  passed: boolean;
  roll?: number;
}

const TELEMETRY_ENABLED = process.env.ENABLE_TELEMETRY === 'true';
const TELEMETRY_DIR = process.env.TELEMETRY_DIR || path.join(process.cwd(), 'telemetry');
const TELEMETRY_FILE = path.join(TELEMETRY_DIR, `playtest-${new Date().toISOString().split('T')[0]}.jsonl`);

// Ensure telemetry directory exists
if (TELEMETRY_ENABLED) {
  if (!fs.existsSync(TELEMETRY_DIR)) {
    fs.mkdirSync(TELEMETRY_DIR, { recursive: true });
  }
}

/**
 * Write a telemetry event to the log file
 */
function writeEvent(event: TelemetryEvent): void {
  if (!TELEMETRY_ENABLED) {
    return;
  }

  try {
    const line = JSON.stringify(event) + '\n';
    fs.appendFileSync(TELEMETRY_FILE, line, 'utf8');
  } catch (error) {
    // Silently fail - don't break gameplay if telemetry fails
    console.error('[Telemetry] Failed to write event:', error);
  }
}

/**
 * Log when a run starts
 */
export function logRunStart(data: RunStartData): void {
  writeEvent({
    timestamp: new Date().toISOString(),
    eventType: 'run_start',
    data: {
      runId: data.runId,
      tokenId: data.tokenId,
      mode: data.mode,
      walletAddress: data.walletAddress,
    },
  });
}

/**
 * Log when a run completes
 */
export function logRunComplete(data: RunCompleteData): void {
  writeEvent({
    timestamp: new Date().toISOString(),
    eventType: 'run_complete',
    data: {
      runId: data.runId,
      outcome: data.outcome,
      score: data.score,
      nodesVisited: data.nodesVisited,
      xpGained: data.xpGained,
      durationSeconds: data.durationSeconds,
    },
  });
}

/**
 * Log when a node is encountered and resolved
 */
export function logNodeEncounter(data: NodeEncounterData): void {
  writeEvent({
    timestamp: new Date().toISOString(),
    eventType: 'node_encounter',
    data: {
      runId: data.runId,
      nodeId: data.nodeId,
      nodeType: data.nodeType,
      outcome: data.outcome,
      choiceId: data.choiceId,
    },
  });
}

/**
 * Log a stat check result
 */
export function logStatCheck(data: StatCheckData): void {
  writeEvent({
    timestamp: new Date().toISOString(),
    eventType: 'stat_check',
    data: {
      runId: data.runId,
      stat: data.stat,
      value: data.value,
      difficulty: data.difficulty,
      passed: data.passed,
      roll: data.roll,
    },
  });
}

/**
 * Check if telemetry is enabled
 */
export function isTelemetryEnabled(): boolean {
  return TELEMETRY_ENABLED;
}

/**
 * Get the current telemetry file path
 */
export function getTelemetryFilePath(): string | null {
  return TELEMETRY_ENABLED ? TELEMETRY_FILE : null;
}

