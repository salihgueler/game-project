import { useEffect, useState } from "react";
import { Trophy, Medal, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchGlobalLeaderboard, type GlobalLeaderboardEntry } from "./api";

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

export function WelcomeLeaderboard() {
  const [entries, setEntries] = useState<GlobalLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGlobalLeaderboard()
      .then(setEntries)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="bg-amber-400 border-amber-500">
      <CardHeader className="pb-2">
        <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Global Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-4 text-slate-700">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…
          </div>
        ) : entries.length === 0 ? (
          <p className="text-slate-700 text-sm text-center py-4">
            No scores yet. Be the first!
          </p>
        ) : (
          <div className="space-y-1.5">
            {entries.map((entry, index) => (
              <div
                key={`${entry.player_name}-${entry.completed_at}-${index}`}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-amber-300/60 text-slate-900"
              >
                <div className="w-8 flex justify-center shrink-0">
                  {getRankDisplay(index)}
                </div>
                <span className="text-lg shrink-0">{entry.avatar}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium truncate block">
                    {entry.player_name}
                  </span>
                  <span className="text-xs text-slate-600 truncate block">
                    {entry.event_name}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Medal className="w-3.5 h-3.5 text-slate-600" />
                  <span className="text-sm font-bold tabular-nums text-slate-800">
                    {entry.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
