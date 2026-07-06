import { useEffect, useState } from "react";
import { Trophy, Medal, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  fetchEventLeaderboard,
  type LeaderboardEntry,
  type EventLeaderboardResponse,
} from "./api";

interface EventLeaderboardProps {
  eventId: number;
  onEventLoaded?: (event: EventLeaderboardResponse["event"]) => void;
}

// How often to re-fetch the leaderboard so it updates live, in milliseconds.
const POLL_INTERVAL_MS = 10000;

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

function formatTime(seconds: number | null): string {
  if (seconds == null) return "-";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function EventLeaderboard({
  eventId,
  onEventLoaded,
}: EventLeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    // isInitial drives the full-screen spinner and error state. Background
    // polls refresh entries silently and keep the last good data on failure,
    // so a transient network blip doesn't wipe the visible leaderboard.
    const load = (isInitial: boolean) => {
      if (isInitial) {
        setLoading(true);
        setError("");
      }
      fetchEventLeaderboard(eventId)
        .then((data) => {
          if (cancelled) return;
          setEntries(data.leaderboard);
          onEventLoaded?.(data.event);
          setError("");
        })
        .catch((err) => {
          if (!cancelled && isInitial)
            setError(err instanceof Error ? err.message : "Failed to load");
        })
        .finally(() => {
          if (!cancelled && isInitial) setLoading(false);
        });
    };

    load(true);
    const intervalId = setInterval(() => load(false), POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [eventId]);

  return (
    <Card className="bg-amber-400 border-amber-500">
      <CardHeader className="pb-2">
        <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-4 text-slate-700">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…
          </div>
        ) : error ? (
          <p className="text-slate-700 text-sm text-center py-4">{error}</p>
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
                <span className="flex-1 text-sm font-medium truncate text-slate-900">
                  {entry.player_name}
                </span>
                <span className="text-xs text-slate-600 shrink-0">
                  {formatTime(entry.time_taken_seconds)}
                </span>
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
