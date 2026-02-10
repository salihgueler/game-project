import { useEffect, useState } from "react";
import { Trophy, Medal, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getLeaderboard,
  resetLeaderboard,
  type LeaderboardEntry,
} from "./leaderboard";

interface LeaderboardPanelProps {
  currentUsername?: string;
  refreshKey?: number; // bump to force refresh
}

function getRankDisplay(index: number) {
  if (index === 0) return <span className="text-2xl">🥇</span>;
  if (index === 1) return <span className="text-2xl">🥈</span>;
  if (index === 2) return <span className="text-2xl">🥉</span>;
  return (
    <span className="text-slate-400 font-bold text-sm w-6 text-center">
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
    <Card className="bg-amber-400 border-amber-500">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Leaderboard
          </CardTitle>
          <button
            onClick={handleReset}
            className="text-slate-700 hover:text-slate-900 transition-colors p-1"
            title="Reset leaderboard"
            aria-label="Reset leaderboard"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-slate-700 text-sm text-center py-4">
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
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                    isCurrentUser
                      ? "bg-slate-900 text-white"
                      : "bg-amber-300/60 text-slate-900"
                  }`}
                >
                  <div className="w-8 flex justify-center shrink-0">
                    {getRankDisplay(index)}
                  </div>
                  <span className="text-lg shrink-0">{entry.avatar}</span>
                  <span
                    className={`flex-1 text-sm font-medium truncate ${
                      isCurrentUser ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {entry.username}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <Medal
                      className={`w-3.5 h-3.5 ${isCurrentUser ? "text-amber-400" : "text-slate-600"}`}
                    />
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        isCurrentUser ? "text-amber-400" : "text-slate-800"
                      }`}
                    >
                      {entry.score}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default LeaderboardPanel;
