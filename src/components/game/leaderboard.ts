// Leaderboard types and localStorage service

export interface LeaderboardEntry {
  username: string;
  avatar: string;
  score: number;
  tilesCompleted: number;
  date: string; // ISO string
}

const LEADERBOARD_KEY = "treasure-hunt-leaderboard";
const MAX_ENTRIES = 10;

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    username: "SlowPoke42",
    avatar: "🐢",
    score: 35,
    tilesCompleted: 3,
    date: "2026-02-01T10:00:00Z",
  },
  {
    username: "BugHunter",
    avatar: "🐛",
    score: 30,
    tilesCompleted: 2,
    date: "2026-02-02T14:30:00Z",
  },
  {
    username: "NullPointer",
    avatar: "💀",
    score: 25,
    tilesCompleted: 2,
    date: "2026-01-28T09:15:00Z",
  },
  {
    username: "StackOverflow",
    avatar: "📚",
    score: 25,
    tilesCompleted: 1,
    date: "2026-02-05T16:45:00Z",
  },
  {
    username: "SyntaxErr0r",
    avatar: "🤯",
    score: 20,
    tilesCompleted: 2,
    date: "2026-01-30T11:20:00Z",
  },
  {
    username: "CoffeeScript",
    avatar: "☕",
    score: 15,
    tilesCompleted: 1,
    date: "2026-02-03T08:00:00Z",
  },
  {
    username: "GitPushForce",
    avatar: "💥",
    score: 15,
    tilesCompleted: 1,
    date: "2026-02-06T13:10:00Z",
  },
  {
    username: "404NotFound",
    avatar: "👻",
    score: 10,
    tilesCompleted: 1,
    date: "2026-01-25T17:30:00Z",
  },
  {
    username: "CtrlZ_Hero",
    avatar: "⌨️",
    score: 10,
    tilesCompleted: 1,
    date: "2026-02-07T12:00:00Z",
  },
  {
    username: "HelloWorld",
    avatar: "🌍",
    score: 5,
    tilesCompleted: 1,
    date: "2026-02-08T15:45:00Z",
  },
];

function loadFromStorage(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LeaderboardEntry[];
  } catch {
    return [];
  }
}

function saveToStorage(entries: LeaderboardEntry[]): void {
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
}

/** Returns the top 10 leaderboard entries, sorted by score descending. */
export function getLeaderboard(): LeaderboardEntry[] {
  const stored = loadFromStorage();
  if (stored.length === 0) {
    // Seed with mock data on first load
    saveToStorage(MOCK_LEADERBOARD);
    return [...MOCK_LEADERBOARD];
  }
  return stored.sort((a, b) => b.score - a.score).slice(0, MAX_ENTRIES);
}

/**
 * Adds a score to the leaderboard. Returns the updated leaderboard
 * and the player's rank (1-based), or null if they didn't make top 10.
 */
export function addScore(entry: LeaderboardEntry): {
  leaderboard: LeaderboardEntry[];
  rank: number | null;
} {
  const current = getLeaderboard();
  const all = [...current, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_ENTRIES);
  saveToStorage(all);

  const rank = all.findIndex(
    (e) =>
      e.username === entry.username &&
      e.score === entry.score &&
      e.date === entry.date,
  );

  return {
    leaderboard: all,
    rank: rank !== -1 ? rank + 1 : null,
  };
}

/** Points awarded per difficulty level. */
export const POINTS_BY_DIFFICULTY: Record<"easy" | "medium" | "hard", number> =
  {
    easy: 10,
    medium: 25,
    hard: 50,
  };

/** Clears the leaderboard and re-seeds with mock data. */
export function resetLeaderboard(): LeaderboardEntry[] {
  saveToStorage(MOCK_LEADERBOARD);
  return [...MOCK_LEADERBOARD];
}
