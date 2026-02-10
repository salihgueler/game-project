import { useEffect, useState } from "react";
import { Trophy, Medal, RotateCcw } from "lucide-react";
import {
  getLeaderboard,
  resetLeaderboard,
  type LeaderboardEntry,
} from "./leaderboard";

interface LeaderboardPanelProps {
  currentUsername?: string;
  refreshKey?: number;
}

function getRankDisplay(index: number) {
  if (index === 0) return <span className="text-2xl">🥇</span>;
  if (index === 1) return <span className="text-2xl">🥈</span>;
  if (index === 2) return <span className="text-2xl">🥉</span>;
  return (
    <span className="text-stone-500 font-bold text-sm w-6 text-center">
      {index + 1}
    </span>
  );
}

export function LeaderboardPanel({
  currentUsername,
  refreshKey,
}: LeaderboardPanelProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    setEntries(getLeaderboard());
  }, [refreshKey]);

  const handleReset = () => {
    const fresh = resetLeaderboard();
    setEntries(fresh);
  };

  return (
    <div className="golden-panel rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-stone-900 text-base font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Leaderboard
        </h3>
        <button
          onClick={handleReset}
          className="text-stone-600 hover:text-stone-900 transition-colors p-1"
          title="Reset leaderboard"
          aria-label="Reset leaderboard"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
      {entries.length === 0 ? (
        <p className="text-stone-700 text-sm text-center py-4">
          No scores yet. Be the first!
        </p>
      ) : (
        <div className="space-y-1.5">
          {entries.map((entry, index) => {
            const isCurrentUser =
              currentUsername && entry.username === currentUsername;
            return (
              <div
                key={`${entry.username}-${entry.date}`}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors"
                style={
                  isCurrentUser
                    ? { backgroundColor: "#1a1208", color: "#f5deb3" }
                    : { backgroundColor: "rgba(26,18,8,0.08)" }
                }
              >
                <div className="w-8 flex justify-center shrink-0">
                  {getRankDisplay(index)}
                </div>
                <span className="text-lg shrink-0">{entry.avatar}</span>
                <span
                  className={`flex-1 text-sm font-medium truncate ${isCurrentUser ? "text-amber-100" : "text-stone-900"}`}
                >
                  {entry.username}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <Medal
                    className={`w-3.5 h-3.5 ${isCurrentUser ? "text-amber-400" : "text-stone-600"}`}
                  />
                  <span
                    className={`text-sm font-bold tabular-nums ${isCurrentUser ? "text-amber-400" : "text-stone-800"}`}
                  >
                    {entry.score}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LeaderboardPanel;
