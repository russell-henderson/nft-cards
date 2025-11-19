/**
 * Playtest Metrics Query Script
 * 
 * Reads telemetry data from JSONL files and displays playtest metrics.
 * 
 * Usage:
 *   npm run query-metrics [telemetry-file-path]
 * 
 * If no file path is provided, uses the most recent telemetry file.
 * 
 * Reference: @PLAYTEST_PLAN.md section 6
 */

import fs from 'fs';
import path from 'path';

interface TelemetryEvent {
  timestamp: string;
  eventType: string;
  data: Record<string, any>;
}

interface Metrics {
  runsStarted: number;
  runsCompleted: number;
  runsByMode: { standard: number; demo: number };
  averageNodesPerRun: number;
  successRateByNodeType: Record<string, { total: number; success: number; partial: number; failure: number }>;
  successRateByDifficulty: Record<string, { total: number; passed: number; failed: number }>;
  averageXPPerRun: number;
  itemRarityDistribution: Record<string, number>;
  averageRunDuration: number;
}

function findLatestTelemetryFile(): string | null {
  const telemetryDir = process.env.TELEMETRY_DIR || path.join(process.cwd(), 'telemetry');
  
  if (!fs.existsSync(telemetryDir)) {
    return null;
  }

  const files = fs.readdirSync(telemetryDir)
    .filter(f => f.startsWith('playtest-') && f.endsWith('.jsonl'))
    .map(f => path.join(telemetryDir, f))
    .sort((a, b) => {
      const statA = fs.statSync(a);
      const statB = fs.statSync(b);
      return statB.mtime.getTime() - statA.mtime.getTime();
    });

  return files.length > 0 ? files[0] : null;
}

function loadTelemetryEvents(filePath: string): TelemetryEvent[] {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n').filter(line => line.trim());
  
  return lines.map(line => {
    try {
      return JSON.parse(line) as TelemetryEvent;
    } catch (error) {
      console.error(`Failed to parse line: ${line}`, error);
      return null;
    }
  }).filter((event): event is TelemetryEvent => event !== null);
}

function calculateMetrics(events: TelemetryEvent[]): Metrics {
  const metrics: Metrics = {
    runsStarted: 0,
    runsCompleted: 0,
    runsByMode: { standard: 0, demo: 0 },
    averageNodesPerRun: 0,
    successRateByNodeType: {},
    successRateByDifficulty: {},
    averageXPPerRun: 0,
    itemRarityDistribution: {},
    averageRunDuration: 0,
  };

  const runs = new Map<string, {
    mode?: 'standard' | 'demo';
    nodes: number;
    completed: boolean;
    outcome?: string;
    xp?: number;
    duration?: number;
  }>();

  const nodeEncounters: Array<{ nodeType: string; outcome: string }> = [];
  const statChecks: Array<{ difficulty: number; passed: boolean }> = [];

  // Process events
  for (const event of events) {
    switch (event.eventType) {
      case 'run_start':
        metrics.runsStarted++;
        const mode = event.data.mode as 'standard' | 'demo';
        metrics.runsByMode[mode]++;
        runs.set(event.data.runId, {
          mode,
          nodes: 0,
          completed: false,
        });
        break;

      case 'node_encounter':
        const run = runs.get(event.data.runId);
        if (run) {
          run.nodes++;
        }
        nodeEncounters.push({
          nodeType: event.data.nodeType,
          outcome: event.data.outcome || 'unknown',
        });
        break;

      case 'stat_check':
        statChecks.push({
          difficulty: event.data.difficulty,
          passed: event.data.passed,
        });
        break;

      case 'run_complete':
        metrics.runsCompleted++;
        const completedRun = runs.get(event.data.runId);
        if (completedRun) {
          completedRun.completed = true;
          completedRun.outcome = event.data.outcome;
          completedRun.xp = event.data.xpGained;
          completedRun.duration = event.data.durationSeconds;
        }
        break;
    }
  }

  // Calculate averages
  const completedRuns = Array.from(runs.values()).filter(r => r.completed);
  if (completedRuns.length > 0) {
    metrics.averageNodesPerRun = 
      completedRuns.reduce((sum, r) => sum + r.nodes, 0) / completedRuns.length;
    
    const xpValues = completedRuns.map(r => r.xp || 0).filter(xp => xp > 0);
    if (xpValues.length > 0) {
      metrics.averageXPPerRun = xpValues.reduce((sum, xp) => sum + xp, 0) / xpValues.length;
    }

    const durations = completedRuns.map(r => r.duration || 0).filter(d => d > 0);
    if (durations.length > 0) {
      metrics.averageRunDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    }
  }

  // Calculate node type success rates
  for (const encounter of nodeEncounters) {
    if (!metrics.successRateByNodeType[encounter.nodeType]) {
      metrics.successRateByNodeType[encounter.nodeType] = {
        total: 0,
        success: 0,
        partial: 0,
        failure: 0,
      };
    }
    const stats = metrics.successRateByNodeType[encounter.nodeType];
    stats.total++;
    if (encounter.outcome === 'success') stats.success++;
    else if (encounter.outcome === 'partial_success') stats.partial++;
    else if (encounter.outcome === 'failure') stats.failure++;
  }

  // Calculate difficulty success rates
  for (const check of statChecks) {
    const difficultyKey = check.difficulty.toString();
    if (!metrics.successRateByDifficulty[difficultyKey]) {
      metrics.successRateByDifficulty[difficultyKey] = {
        total: 0,
        passed: 0,
        failed: 0,
      };
    }
    const stats = metrics.successRateByDifficulty[difficultyKey];
    stats.total++;
    if (check.passed) stats.passed++;
    else stats.failed++;
  }

  return metrics;
}

function formatMetrics(metrics: Metrics): string {
  const lines: string[] = [];

  lines.push('='.repeat(60));
  lines.push('PLAYTEST METRICS SUMMARY');
  lines.push('='.repeat(60));
  lines.push('');

  // Run statistics
  lines.push('Run Statistics:');
  lines.push(`  Runs Started: ${metrics.runsStarted}`);
  lines.push(`  Runs Completed: ${metrics.runsCompleted}`);
  lines.push(`  Completion Rate: ${metrics.runsStarted > 0 ? ((metrics.runsCompleted / metrics.runsStarted) * 100).toFixed(1) : 0}%`);
  lines.push(`  Standard Mode: ${metrics.runsByMode.standard}`);
  lines.push(`  Demo Mode: ${metrics.runsByMode.demo}`);
  lines.push('');

  // Node statistics
  lines.push('Node Statistics:');
  lines.push(`  Average Nodes per Run: ${metrics.averageNodesPerRun.toFixed(1)}`);
  lines.push('');

  // Node type success rates
  lines.push('Success Rate by Node Type:');
  for (const [nodeType, stats] of Object.entries(metrics.successRateByNodeType)) {
    const successRate = stats.total > 0 ? ((stats.success / stats.total) * 100).toFixed(1) : '0.0';
    const partialRate = stats.total > 0 ? ((stats.partial / stats.total) * 100).toFixed(1) : '0.0';
    const failureRate = stats.total > 0 ? ((stats.failure / stats.total) * 100).toFixed(1) : '0.0';
    lines.push(`  ${nodeType}:`);
    lines.push(`    Total: ${stats.total}`);
    lines.push(`    Success: ${stats.success} (${successRate}%)`);
    lines.push(`    Partial: ${stats.partial} (${partialRate}%)`);
    lines.push(`    Failure: ${stats.failure} (${failureRate}%)`);
  }
  lines.push('');

  // Difficulty success rates
  lines.push('Stat Check Success Rate by Difficulty:');
  const difficultyLabels: Record<string, string> = {
    '10': 'Easy (DC 10)',
    '15': 'Normal (DC 15)',
    '20': 'Hard (DC 20)',
    '25': 'Extreme (DC 25)',
  };
  for (const [difficulty, stats] of Object.entries(metrics.successRateByDifficulty)) {
    const passRate = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) : '0.0';
    const label = difficultyLabels[difficulty] || `DC ${difficulty}`;
    lines.push(`  ${label}:`);
    lines.push(`    Total: ${stats.total}`);
    lines.push(`    Passed: ${stats.passed} (${passRate}%)`);
    lines.push(`    Failed: ${stats.failed} (${(100 - parseFloat(passRate)).toFixed(1)}%)`);
  }
  lines.push('');

  // XP and duration
  lines.push('Progression Statistics:');
  lines.push(`  Average XP per Run: ${metrics.averageXPPerRun.toFixed(1)}`);
  lines.push(`  Average Run Duration: ${Math.floor(metrics.averageRunDuration)} seconds (${(metrics.averageRunDuration / 60).toFixed(1)} minutes)`);
  lines.push('');

  lines.push('='.repeat(60));

  return lines.join('\n');
}

function main() {
  const filePath = process.argv[2] || findLatestTelemetryFile();

  if (!filePath) {
    console.error('No telemetry file found. Make sure ENABLE_TELEMETRY=true and runs have been executed.');
    process.exit(1);
  }

  if (!fs.existsSync(filePath)) {
    console.error(`Telemetry file not found: ${filePath}`);
    process.exit(1);
  }

  console.log(`Loading telemetry from: ${filePath}`);
  console.log('');

  const events = loadTelemetryEvents(filePath);
  console.log(`Loaded ${events.length} events`);
  console.log('');

  const metrics = calculateMetrics(events);
  const output = formatMetrics(metrics);
  console.log(output);
}

if (require.main === module) {
  main();
}

export { calculateMetrics, formatMetrics, loadTelemetryEvents };

