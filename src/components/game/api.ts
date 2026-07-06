/**
 * API client for the Quest backend (game-engine).
 * Base URL defaults to localhost:5001 for local development.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5001";

// --- Game Flow APIs (no auth required) ---

/**
 * Validate whether a builder.aws.com alias exists.
 * Returns { valid, enabled } — when the feature is disabled, valid is always true.
 * On network errors, returns valid=true to avoid blocking the user.
 */
export async function validateBuilderAlias(
  alias: string,
): Promise<{ valid: boolean; enabled: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/api/game/validate-builder-alias`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alias }),
    });
    if (!res.ok) return { valid: true, enabled: false };
    const data: { valid: boolean; enabled: boolean } = await res.json();
    return data;
  } catch {
    return { valid: true, enabled: false };
  }
}

export interface JoinEventResponse {
  event_id: number;
  event_name: string;
  theme: string;
  custom_welcome_text: string | null;
  question_bank_name: string | null;
  survey_link: string | null;
}

export async function joinEvent(
  accessCode: string,
): Promise<JoinEventResponse> {
  const res = await fetch(`${API_BASE}/api/game/join`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ access_code: accessCode }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to join event");
  }
  return res.json();
}

export interface PlayerResponse {
  id: number;
  name: string;
  avatar: string;
  preferred_coding_language: string;
  difficulty: string;
  created_at: string;
  session_token?: string;
}

const PLAYER_TOKEN_KEY = "player-session-token";

let playerSessionToken: string | null =
  sessionStorage.getItem(PLAYER_TOKEN_KEY);

export function getPlayerSessionToken(): string | null {
  return playerSessionToken;
}

function persistPlayerSessionToken(token: string | null): void {
  playerSessionToken = token;
  if (token) {
    sessionStorage.setItem(PLAYER_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(PLAYER_TOKEN_KEY);
  }
}

export function clearPlayerSession(): void {
  persistPlayerSessionToken(null);
}

export async function createPlayer(data: {
  name: string;
  avatar: string;
  preferred_coding_language: string;
  difficulty: string;
}): Promise<PlayerResponse> {
  const res = await fetch(`${API_BASE}/api/game/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to create player");
  }
  const player: PlayerResponse = await res.json();
  if (player.session_token) {
    persistPlayerSessionToken(player.session_token);
  }
  return player;
}

export interface GameStartQuestion {
  question_id: number;
  question_order: number;
}

export interface StartGameResponse {
  game_id: number;
  event_id: number;
  player_id: number;
  question_count: number;
  questions: GameStartQuestion[];
}

function playerHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (playerSessionToken) {
    headers["Authorization"] = `Bearer ${playerSessionToken}`;
  }
  return headers;
}

export async function startGame(
  eventId: number,
  playerId: number,
): Promise<StartGameResponse> {
  const res = await fetch(`${API_BASE}/api/game/start`, {
    method: "POST",
    headers: playerHeaders(),
    body: JSON.stringify({ event_id: eventId, player_id: playerId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to start game");
  }
  return res.json();
}

export interface EndGameResponse {
  game_id: number;
  player_id: number;
  score: number;
  time_taken_seconds: number;
  completed_at: string;
}

export async function endGame(
  gameId: number,
  playerId: number,
  score: number,
  timeTakenSeconds: number,
): Promise<EndGameResponse> {
  const res = await fetch(`${API_BASE}/api/game/${gameId}/end`, {
    method: "POST",
    headers: playerHeaders(),
    body: JSON.stringify({
      player_id: playerId,
      score,
      time_taken_seconds: timeTakenSeconds,
    }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to end game");
  }
  return res.json();
}

// --- Question APIs (auth required) ---

export interface BackendQuestion {
  id: number;
  question_number: number;
  category: "Coding" | "General" | "MultipleChoice";
  difficulty: "Easy" | "Moderate" | "Hard";
  description: string;
  correct_answer: string;
  hint: string | null;
  options?: string[];
  code_programming_language?: string | null;
  code_sample_input?: string | null;
  code_sample_output?: string | null;
  code_hidden_input?: string | null;
  code_hidden_output?: string | null;
  code_variants?: Array<{
    language: string;
    starter_code?: string | null;
    code_sample_input?: string | null;
    code_sample_output?: string | null;
  }>;
  available_languages?: string[];
  question_banks: { id: number; name: string }[];
  times_passed: number;
  times_hint_used: number;
  times_incorrect: number;
  times_correct: number;
  created_at: string;
  updated_at: string;
}

export async function getQuestion(
  questionId: number,
): Promise<BackendQuestion> {
  const res = await fetch(`${API_BASE}/api/questions/${questionId}`, {
    headers: playerHeaders(),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to fetch question");
  }
  return res.json();
}

/**
 * List questions with optional language filter.
 * Used to identify which coding questions match the player's preferred language.
 */
export async function listQuestions(
  language?: string,
): Promise<BackendQuestion[]> {
  const params = new URLSearchParams();
  if (language) params.set("language", language);
  const url = `${API_BASE}/api/questions${params.toString() ? `?${params}` : ""}`;
  const res = await fetch(url, { headers: playerHeaders() });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to list questions");
  }
  return res.json();
}

export interface AnswerResult {
  correct: boolean;
  grade: string;
  message: string;
  confidence?: number;
  correct_answer?: string;
  hint_passed?: boolean;
  hidden_passed?: boolean;
}

export async function submitAnswer(
  questionId: number,
  answer: string,
  gameId?: number,
  playerId?: number,
  tileDifficulty?: string,
  language?: string,
): Promise<AnswerResult> {
  const payload: Record<string, string | number> = { answer };
  if (gameId !== undefined) payload.game_id = gameId;
  if (playerId !== undefined) payload.player_id = playerId;
  if (tileDifficulty !== undefined) payload.tile_difficulty = tileDifficulty;
  if (language !== undefined) payload.language = language;

  const res = await fetch(`${API_BASE}/api/questions/${questionId}/answer`, {
    method: "POST",
    headers: playerHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to submit answer");
  }
  return res.json();
}

export interface HintResponse {
  hint: string;
  reduced_options?: string[];
  sample_input?: string | null;
  sample_output?: string | null;
}

export async function getHint(questionId: number): Promise<HintResponse> {
  const res = await fetch(`${API_BASE}/api/questions/${questionId}/hint`, {
    headers: playerHeaders(),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to get hint");
  }
  return res.json();
}

// --- Config API ---

export async function getConfig(): Promise<Record<string, string>> {
  const res = await fetch(`${API_BASE}/api/game/config`);
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Failed to fetch config");
  }
  return res.json();
}

// --- Converters: Backend → Frontend types ---

import type {
  Question,
  MultipleChoiceQuestion,
  CodingQuestion,
  GeneralKnowledgeQuestion,
} from "./types";
import { mapDifficulty } from "./types";

export function convertBackendQuestion(bq: BackendQuestion): Question {
  const difficulty = mapDifficulty(bq.difficulty);
  const hint = bq.hint ?? "";

  if (bq.category === "MultipleChoice") {
    const options = (bq.options ?? [])
      .filter((text): text is string => text != null && text !== "")
      .map((text, i) => ({
        id: String.fromCharCode(97 + i), // a, b, c, d...
        text,
      }));
    // Find the correct option by matching text to correct_answer
    const correctAnswer = bq.correct_answer ?? "";
    const correctOption = options.find(
      (o) => o.text.trim().toLowerCase() === correctAnswer.trim().toLowerCase(),
    );
    const mc: MultipleChoiceQuestion = {
      id: `q-${bq.id}`,
      backendId: bq.id,
      type: "multiple-choice",
      difficulty,
      question: bq.description,
      hint,
      explanation: "",
      options,
      correctOptionId: correctOption?.id ?? options[0]?.id ?? "a",
    };
    return mc;
  }

  if (bq.category === "Coding") {
    const clampLang = (l: string): "java" | "typescript" | "python" => {
      const lower = (l ?? "").toLowerCase();
      return (
        ["java", "typescript", "python"].includes(lower) ? lower : "java"
      ) as "java" | "typescript" | "python";
    };

    const toVariant = (v: {
      language: string;
      starter_code?: string | null;
      code_sample_input?: string | null;
      code_sample_output?: string | null;
    }) => ({
      language: clampLang(v.language),
      starterCode: v.starter_code ?? "",
      expectedOutput: v.code_sample_output ?? "",
      testCases:
        v.code_sample_input && v.code_sample_output
          ? [
              {
                input: v.code_sample_input,
                expectedOutput: v.code_sample_output,
              },
            ]
          : [],
    });

    let variants = (bq.code_variants ?? []).map(toVariant);

    // Legacy fallback: no variants -> synthesize one from the flat code_* fields.
    if (variants.length === 0) {
      variants = [
        toVariant({
          language: bq.code_programming_language ?? "java",
          starter_code: null,
          code_sample_input: bq.code_sample_input,
          code_sample_output: bq.code_sample_output,
        }),
      ];
    }

    const primary = variants[0];
    const coding: CodingQuestion = {
      id: `q-${bq.id}`,
      backendId: bq.id,
      type: "coding",
      difficulty,
      question: bq.description,
      hint,
      explanation: "",
      language: primary.language,
      starterCode: primary.starterCode,
      expectedOutput: primary.expectedOutput,
      testCases: primary.testCases,
      availableLanguages: variants.map((v) => v.language),
      variants,
    };
    return coding;
  }

  // General knowledge
  const gk: GeneralKnowledgeQuestion = {
    id: `q-${bq.id}`,
    backendId: bq.id,
    type: "general-knowledge",
    difficulty,
    question: bq.description,
    hint,
    explanation: "",
    acceptableAnswers: [bq.correct_answer],
    placeholder: "Type your answer here...",
  };
  return gk;
}

// --- Badge API ---

const BADGE_API_BASE = "https://look.my-badge.info";

export interface BadgeResponse {
  badge: {
    id: number;
    uuid: string;
    recipient_name: string;
    template_id: number;
    custom_data: Record<string, string>;
    image_path: string;
    qr_code_path: string;
    public_url: string;
    created_at: string;
  };
  public_url: string;
  qr_code_url: string;
}

export async function generateBadge(
  recipientName: string,
  score: number,
): Promise<BadgeResponse> {
  const res = await fetch(`${BADGE_API_BASE}/api/badges`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      template_id: 4,
      recipient_name: recipientName,
      custom_data: {
        score: `Scored: ${score} points`,
      },
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      (err as { error?: string }).error ?? "Failed to generate badge",
    );
  }
  return res.json() as Promise<BadgeResponse>;
}

// --- Leaderboard APIs ---

export interface LeaderboardEntry {
  player_name: string;
  avatar: string;
  score: number;
  time_taken_seconds: number | null;
  completed_at: string | null;
}

export interface GlobalLeaderboardEntry extends LeaderboardEntry {
  event_name: string;
}

export interface EventLeaderboardResponse {
  event: {
    id: number;
    name: string;
    access_code: string;
  };
  leaderboard: LeaderboardEntry[];
}

export async function fetchEventLeaderboard(
  eventId: number,
): Promise<EventLeaderboardResponse> {
  const res = await fetch(`${API_BASE}/api/game/leaderboard/${eventId}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      (err as { error?: string }).error ?? "Failed to fetch leaderboard",
    );
  }
  return res.json();
}

export async function fetchGlobalLeaderboard(): Promise<
  GlobalLeaderboardEntry[]
> {
  const res = await fetch(`${API_BASE}/api/game/leaderboard`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      (err as { error?: string }).error ?? "Failed to fetch leaderboard",
    );
  }
  return res.json();
}
