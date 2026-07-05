/**
 * Admin API client for the Quest backend (game-engine).
 * Uses Cognito ID tokens for admin authentication.
 */

import { getIdToken } from "./adminAuth";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5001";

async function adminFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getIdToken();
  if (!token) {
    throw new Error("Not authenticated. Please sign in.");
  }
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");
  const res = await fetch(url, { ...init, headers });
  return res;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Interfaces matching backend serialization
// ---------------------------------------------------------------------------

export interface AdminEvent {
  id: number;
  name: string;
  access_code: string;
  question_bank_id: number;
  question_bank_name: string | null;
  theme: string;
  custom_welcome_text: string | null;
  survey_link: string | null;
  code_expiry: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminQuestionBank {
  id: number;
  name: string;
  question_count: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionBankRef {
  id: number;
  name: string;
}

export interface CodeVariantData {
  language: string;
  starter_code?: string | null;
  code_sample_input?: string | null;
  code_sample_output?: string | null;
  code_hidden_input?: string | null;
  code_hidden_output?: string | null;
}

export interface AdminQuestion {
  id: number;
  question_number: number;
  category: "Coding" | "General" | "MultipleChoice";
  difficulty: "Easy" | "Moderate" | "Hard";
  description: string;
  correct_answer: string;
  hint: string | null;
  question_banks: QuestionBankRef[];
  times_passed: number;
  times_hint_used: number;
  times_incorrect: number;
  times_correct: number;
  created_at: string;
  updated_at: string;
  options?: string[];
  code_programming_language?: string | null;
  code_sample_input?: string | null;
  code_sample_output?: string | null;
  code_hidden_input?: string | null;
  code_hidden_output?: string | null;
  code_variants?: CodeVariantData[];
}

export interface AssignResult {
  assigned: number[];
  already_assigned: number[];
  not_found: number[];
}

export interface UnassignResult {
  removed: number[];
  not_in_bank: number[];
}

// ---------------------------------------------------------------------------
// Event CRUD
// ---------------------------------------------------------------------------

export async function listEvents(): Promise<AdminEvent[]> {
  const res = await adminFetch(`${API_BASE}/api/events`);
  return handleResponse<AdminEvent[]>(res);
}

export async function getEvent(id: number): Promise<AdminEvent> {
  const res = await adminFetch(`${API_BASE}/api/events/${id}`);
  return handleResponse<AdminEvent>(res);
}

export interface CreateEventPayload {
  name: string;
  theme: string;
  question_bank_id: number;
  custom_welcome_text?: string;
  survey_link?: string;
  code_expiry?: string;
}

export async function createEvent(
  data: CreateEventPayload,
): Promise<AdminEvent> {
  const res = await adminFetch(`${API_BASE}/api/events`, {
    method: "POST",
    body: JSON.stringify(data),
  });
  return handleResponse<AdminEvent>(res);
}

export interface UpdateEventPayload {
  name?: string;
  theme?: string;
  question_bank_id?: number;
  custom_welcome_text?: string;
  survey_link?: string;
  code_expiry?: string | null;
}

export async function updateEvent(
  id: number,
  data: UpdateEventPayload,
): Promise<AdminEvent> {
  const res = await adminFetch(`${API_BASE}/api/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return handleResponse<AdminEvent>(res);
}

export async function deleteEvent(id: number): Promise<void> {
  const res = await adminFetch(`${API_BASE}/api/events/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `Delete failed (${res.status})`);
  }
}

// ---------------------------------------------------------------------------
// Question Bank CRUD
// ---------------------------------------------------------------------------

export async function listBanks(): Promise<AdminQuestionBank[]> {
  const res = await adminFetch(`${API_BASE}/api/banks`);
  return handleResponse<AdminQuestionBank[]>(res);
}

export async function getBank(id: number): Promise<AdminQuestionBank> {
  const res = await adminFetch(`${API_BASE}/api/banks/${id}`);
  return handleResponse<AdminQuestionBank>(res);
}

export async function createBank(name: string): Promise<AdminQuestionBank> {
  const res = await adminFetch(`${API_BASE}/api/banks`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  return handleResponse<AdminQuestionBank>(res);
}

export async function updateBank(
  id: number,
  name: string,
): Promise<AdminQuestionBank> {
  const res = await adminFetch(`${API_BASE}/api/banks/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name }),
  });
  return handleResponse<AdminQuestionBank>(res);
}

export async function deleteBank(id: number): Promise<void> {
  const res = await adminFetch(`${API_BASE}/api/banks/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `Delete failed (${res.status})`);
  }
}

// ---------------------------------------------------------------------------
// Bank ↔ Question assignment
// ---------------------------------------------------------------------------

export async function listBankQuestions(
  bankId: number,
): Promise<AdminQuestion[]> {
  const res = await adminFetch(`${API_BASE}/api/banks/${bankId}/questions`);
  return handleResponse<AdminQuestion[]>(res);
}

export async function assignQuestions(
  bankId: number,
  questionIds: number[],
): Promise<AssignResult> {
  const res = await adminFetch(`${API_BASE}/api/banks/${bankId}/questions`, {
    method: "POST",
    body: JSON.stringify({ question_ids: questionIds }),
  });
  return handleResponse<AssignResult>(res);
}

export async function unassignQuestions(
  bankId: number,
  questionIds: number[],
): Promise<UnassignResult> {
  const res = await adminFetch(`${API_BASE}/api/banks/${bankId}/questions`, {
    method: "DELETE",
    body: JSON.stringify({ question_ids: questionIds }),
  });
  return handleResponse<UnassignResult>(res);
}

// ---------------------------------------------------------------------------
// Question CRUD
// ---------------------------------------------------------------------------

export async function listQuestions(): Promise<AdminQuestion[]> {
  const res = await adminFetch(`${API_BASE}/api/questions`);
  return handleResponse<AdminQuestion[]>(res);
}

export async function getQuestion(id: number): Promise<AdminQuestion> {
  const res = await adminFetch(`${API_BASE}/api/questions/${id}`);
  return handleResponse<AdminQuestion>(res);
}

export interface CreateQuestionPayload {
  category: "Coding" | "General" | "MultipleChoice";
  difficulty: "Easy" | "Moderate" | "Hard";
  description: string;
  correct_answer: string;
  hint?: string;
  options?: string[];
  code_programming_language?: string;
  code_sample_input?: string;
  code_sample_output?: string;
  code_hidden_input?: string;
  code_hidden_output?: string;
  code_variants?: CodeVariantData[];
}

export async function createQuestion(
  data: CreateQuestionPayload,
): Promise<AdminQuestion> {
  const res = await adminFetch(`${API_BASE}/api/questions`, {
    method: "POST",
    body: JSON.stringify(data),
  });
  return handleResponse<AdminQuestion>(res);
}

export type UpdateQuestionPayload = Partial<CreateQuestionPayload>;

export async function updateQuestion(
  id: number,
  data: UpdateQuestionPayload,
): Promise<AdminQuestion> {
  const res = await adminFetch(`${API_BASE}/api/questions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return handleResponse<AdminQuestion>(res);
}

export async function deleteQuestion(id: number): Promise<void> {
  const res = await adminFetch(`${API_BASE}/api/questions/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `Delete failed (${res.status})`);
  }
}

// ---------------------------------------------------------------------------
// Question Import
// ---------------------------------------------------------------------------

export interface ImportQuestionsResult {
  imported: number;
  errors: string[];
}

export async function importQuestions(
  questions: CreateQuestionPayload[],
): Promise<ImportQuestionsResult> {
  const res = await adminFetch(`${API_BASE}/api/questions/import`, {
    method: "POST",
    body: JSON.stringify({ questions }),
  });
  return handleResponse<ImportQuestionsResult>(res);
}

export async function deleteAllQuestions(): Promise<{ deleted: number }> {
  const res = await adminFetch(`${API_BASE}/api/questions`, {
    method: "DELETE",
  });
  return handleResponse<{ deleted: number }>(res);
}

// ---------------------------------------------------------------------------
// Global Configuration
// ---------------------------------------------------------------------------

export interface GlobalConfigItem {
  key: string;
  value: string;
  description: string | null;
}

export async function listConfig(): Promise<GlobalConfigItem[]> {
  const res = await adminFetch(`${API_BASE}/api/config`);
  return handleResponse<GlobalConfigItem[]>(res);
}

export async function updateConfig(
  key: string,
  value: string,
  confirm?: boolean,
): Promise<GlobalConfigItem> {
  const payload: Record<string, string | boolean> = { value };
  if (confirm) payload.confirm = true;
  const res = await adminFetch(`${API_BASE}/api/config/${key}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return handleResponse<GlobalConfigItem>(res);
}

// ---------------------------------------------------------------------------
// Audit Log
// ---------------------------------------------------------------------------

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  actor: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: string | null;
}

export interface AuditLogResponse {
  total: number;
  offset: number;
  limit: number;
  entries: AuditLogEntry[];
}

export async function listAuditLogs(params?: {
  action?: string;
  resource_type?: string;
  actor?: string;
  limit?: number;
  offset?: number;
}): Promise<AuditLogResponse> {
  const searchParams = new URLSearchParams();
  if (params?.action) searchParams.set("action", params.action);
  if (params?.resource_type)
    searchParams.set("resource_type", params.resource_type);
  if (params?.actor) searchParams.set("actor", params.actor);
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.offset) searchParams.set("offset", String(params.offset));
  const qs = searchParams.toString();
  const url = `${API_BASE}/api/audit${qs ? `?${qs}` : ""}`;
  const res = await adminFetch(url);
  return handleResponse<AuditLogResponse>(res);
}

// ---------------------------------------------------------------------------
// Admin Leaderboard
// ---------------------------------------------------------------------------

export interface AdminLeaderboardEntry {
  game_player_id: number;
  game_id: number;
  player_id: number;
  player_name: string;
  avatar: string;
  score: number;
  time_taken_seconds: number | null;
  completed_at: string | null;
  event_id?: number;
  event_name?: string;
}

export async function adminGlobalLeaderboard(): Promise<
  AdminLeaderboardEntry[]
> {
  const res = await adminFetch(`${API_BASE}/api/admin/leaderboard/global`);
  return handleResponse<AdminLeaderboardEntry[]>(res);
}

export async function adminEventLeaderboard(
  eventId: number,
): Promise<AdminLeaderboardEntry[]> {
  const res = await adminFetch(
    `${API_BASE}/api/admin/leaderboard/event/${eventId}`,
  );
  return handleResponse<AdminLeaderboardEntry[]>(res);
}

export async function removeLeaderboardEntry(
  gamePlayerId: number,
): Promise<{ message: string }> {
  const res = await adminFetch(
    `${API_BASE}/api/admin/leaderboard/entry/${gamePlayerId}`,
    {
      method: "DELETE",
    },
  );
  return handleResponse<{ message: string }>(res);
}

export async function updateLeaderboardScore(
  gamePlayerId: number,
  score: number,
): Promise<{ game_player_id: number; player_name: string; score: number }> {
  const res = await adminFetch(
    `${API_BASE}/api/admin/leaderboard/entry/${gamePlayerId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ score }),
    },
  );
  return handleResponse<{
    game_player_id: number;
    player_name: string;
    score: number;
  }>(res);
}

export interface AddLeaderboardEntryPayload {
  event_id: number;
  player_name: string;
  avatar?: string;
  score: number;
}

export async function addLeaderboardEntry(
  payload: AddLeaderboardEntryPayload,
): Promise<{
  game_player_id: number;
  player_id: number;
  player_name: string;
  avatar: string;
  score: number;
  event_id: number;
}> {
  const res = await adminFetch(`${API_BASE}/api/admin/leaderboard/entry`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return handleResponse<{
    game_player_id: number;
    player_id: number;
    player_name: string;
    avatar: string;
    score: number;
    event_id: number;
  }>(res);
}
