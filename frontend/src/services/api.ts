/**
 * API service for Archive Runs backend
 * Handles all HTTP requests with auth token management
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export interface ApiError {
  code: string;
  message: string;
}

export interface Node {
  node_id: string;
  type: 'story' | 'challenge' | 'hazard' | 'puzzle' | 'social' | 'boss';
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
    difficulty?: 'easy' | 'normal' | 'hard' | 'extreme' | 'unknown';
  };
  results?: {
    success?: string;
    partial_success?: string;
    failure?: string;
  };
}

export interface StatCheck {
  stat: 'focus' | 'resolve' | 'glitch_control';
  value: number;
  difficulty: number;
  passed: boolean;
}

export interface NodeResult {
  node_id: string;
  choice_id: string;
  result: 'success' | 'partial_success' | 'failure';
  stat_checks?: StatCheck[];
  narration: string;
}

export interface RunSummaryPayload {
  token_id: string;
  outcome: 'success' | 'partial_success' | 'failure';
  score: number;
  duration_seconds: number;
  nodes_visited: number;
  rewards: {
    xp_gained: number;
    level_before: number;
    level_after: number;
    items_gained: Array<{
      item_type: string;
      name: string;
      rarity: string;
      quantity: number;
    }>;
  };
  // Note: Backend returns this as part of summary object in response
}

export interface StartRunResponse {
  run_id: string;
  token_id: string;
  state: string;
  created_at: string;
  node: Node;
  // Note: Backend may return slightly different field names
  // This interface matches the expected response
}

export interface SubmitChoiceResponse {
  run_id: string;
  state: string;
  node_result: NodeResult;
  next_node?: Node;
  summary?: RunSummaryPayload;
  // Note: Backend returns node_result, not nodeResult
}

export interface ProfilePayload {
  player: {
    address: string;
    created_at: string;
    last_seen_at: string;
    account_level: number;
    account_xp: number;
  };
  archivists: Array<{
    token_id: string;
    level: number;
    xp: number;
    last_run_at?: string;
    runs_played: number;
  }>;
  recent_runs: Array<{
    run_id: string;
    token_id: string;
    outcome: string;
    score: number;
    duration_seconds: number;
    started_at: string;
    ended_at?: string;
  }>;
  items: Array<{
    item_id: string;
    item_type: string;
    name: string;
    quantity: number;
    rarity: string;
  }>;
}

/**
 * Get auth token from storage or context
 */
function getAuthToken(): string | null {
  // Try to get from localStorage or context
  // For now, return null - will be managed by useAuth hook
  return localStorage.getItem('auth_token');
}

/**
 * Make HTTP request with error handling
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let error: ApiError;
    try {
      const errorData = await response.json();
      error = {
        code: errorData.error?.code || 'UNKNOWN_ERROR',
        message: errorData.error?.message || `HTTP ${response.status}`,
      };
    } catch {
      error = {
        code: 'HTTP_ERROR',
        message: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      error.message = retryAfter
        ? `Rate limited. Try again in ${retryAfter} seconds.`
        : 'Rate limited. Please slow down.';
    }

    throw error;
  }

  return response.json();
}

/**
 * Start a new run
 * @see @BACKEND_API.md section 5.2
 */
export async function startRun(params: {
  tokenId?: string;
  mode?: 'standard' | 'demo';
  difficulty?: 'easy' | 'normal' | 'hard';
}): Promise<StartRunResponse> {
  return request<StartRunResponse>('/runs/start', {
    method: 'POST',
    body: JSON.stringify({
      token_id: params.tokenId,
      mode: params.mode || 'standard',
      difficulty: params.difficulty || 'normal',
    }),
  });
}

/**
 * Submit a choice and advance the run
 * @see @BACKEND_API.md section 5.3
 */
export async function submitChoice(params: {
  runId: string;
  choiceId: string;
}): Promise<SubmitChoiceResponse> {
  return request<SubmitChoiceResponse>('/runs/choice', {
    method: 'POST',
    body: JSON.stringify({
      run_id: params.runId,
      choice_id: params.choiceId,
    }),
  });
}

/**
 * Get run details
 * @see @BACKEND_API.md section 5.4
 */
export async function getRun(
  runId: string,
  includeNodes = false
): Promise<{
  run_id: string;
  token_id: string;
  state: string;
  created_at: string;
  ended_at?: string;
  summary?: RunSummaryPayload;
  nodes?: any[];
}> {
  return request(
    `/runs/${runId}${includeNodes ? '?include_nodes=true' : ''}`
  );
}

/**
 * Get player profile
 * @see @BACKEND_API.md section 4.1
 */
export async function getProfile(): Promise<ProfilePayload> {
  return request<ProfilePayload>('/profile');
}

/**
 * Get detailed Archivist information
 * @see @BACKEND_API.md section 4.2
 */
export async function getArchivist(tokenId: string): Promise<{
  token_id: string;
  owner_address: string;
  level: number;
  xp: number;
  stats: {
    focus: number;
    resolve: number;
    glitch_control: number;
    link_capacity: number;
  };
  equipped_items: Array<{
    item_id: string;
    slot?: string;
    item_type: string;
    name: string;
    rarity: string;
  }>;
  recent_runs: Array<{
    run_id: string;
    outcome: string;
    score: number;
    ended_at?: string;
  }>;
}> {
  return request(`/archivists/${tokenId}`);
}

/**
 * Get nonce for authentication
 * @see @BACKEND_API.md section 3.1
 */
export async function getNonce(address: string): Promise<{ nonce: string; message: string }> {
  return request<{ nonce: string; message: string }>('/auth/nonce', {
    method: 'POST',
    body: JSON.stringify({ address }),
  });
}

/**
 * Login with signature
 * @see @BACKEND_API.md section 3.2
 */
export async function login(params: {
  address: string;
  signature: string;
}): Promise<{ access_token: string; token_type: string; expires_in: number }> {
  const response = await request<{ access_token: string; token_type: string; expires_in: number }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  // Return in format expected by useAuth
  return {
    access_token: response.access_token,
    token_type: response.token_type,
    expires_in: response.expires_in,
  };
}

