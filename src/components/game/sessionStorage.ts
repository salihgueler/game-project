/**
 * Session persistence for game state using sessionStorage.
 * State survives page refresh but is scoped to the browser tab.
 * Cleared when the game finishes.
 */

import type { TileState } from "./GameBoard";
import type { PlayerSettings } from "./SignUpScreen";
import type { GameStartQuestion } from "./api";

const SESSION_KEY = "treasure-hunt-session";

export interface GameSession {
  screen: "welcome" | "signup" | "game";
  playerSettings: PlayerSettings | null;
  gameId: number | null;
  questionQueue: GameStartQuestion[];
  questionIndex: number;
  tiles: TileState[];
  score: number;
  streak: number;
  gameStartTime: number;
  gameComplete: boolean;
  /** Maps tile IDs to question IDs so each tile always shows the same question */
  tileQuestionMap: Record<string, number>;
  /** Maps tile IDs to the player's submitted answer */
  tileAnswerMap: Record<string, string>;
  /** Survey link from the event, displayed as a QR code */
  surveyLink: string | null;
}

export function saveSession(session: Partial<GameSession>): void {
  try {
    const existing = loadSession();
    const merged = { ...existing, ...session };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

export function loadSession(): GameSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
