import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trophy, Medal, ArrowLeft, Loader2, Compass } from "lucide-react";
import { fetchGlobalLeaderboard, type GlobalLeaderboardEntry } from "./api";
import { FontSizeSelector } from "./FontSizeSelector";

function getRankDisplay(index: number) {
  if (index === 0) return <span className="text-3xl">🥇</span>;
  if (index === 1) return <span className="text-3xl">🥈</span>;
  if (index === 2) return <span className="text-3xl">🥉</span>;
  return (
    <span className="text-slate-400 font-bold text-lg w-8 text-center">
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

export function GlobalLeaderboard() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<GlobalLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGlobalLeaderboard()
      .then(setEntries)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div
      className="min-h-screen w-full overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/pirate-map-bg.png')" }}
    >
      <div className="fixed inset-0 bg-black/40 pointer-events-none" />

      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Compass className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                Global Leaderboard
              </h1>
              <p className="text-slate-400 text-sm">
                Top players across all events
              </p>
            </div>
          </div>
          <FontSizeSelector />
        </header>

        {/* Back button */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-300 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        {/* Leaderboard */}
        <div className="max-w-2xl mx-auto w-full">
          <div className="bg-amber-400 border-2 border-amber-500 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-slate-900" />
              <h2 className="text-xl font-bold text-slate-900">
                Top 10 Players
              </h2>
            </div>

            <div className="px-4 pb-4">
              {loading ? (
                <div className="flex items-center justify-center py-12 text-slate-700">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading…
                </div>
              ) : error ? (
                <p className="text-slate-700 text-center py-12">{error}</p>
              ) : entries.length === 0 ? (
                <p className="text-slate-700 text-center py-12">
                  No scores yet. Be the first to play!
                </p>
              ) : (
                <div className="space-y-2">
                  {entries.map((entry, index) => (
                    <div
                      key={`${entry.player_name}-${entry.completed_at}-${index}`}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-300/60 text-slate-900"
                    >
                      <div className="w-10 flex justify-center shrink-0">
                        {getRankDisplay(index)}
                      </div>
                      <span className="text-2xl shrink-0">{entry.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {entry.player_name}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {entry.event_name}
                        </p>
                      </div>
                      <span className="text-xs text-slate-600 shrink-0">
                        {formatTime(entry.time_taken_seconds)}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <Medal className="w-4 h-4 text-slate-600" />
                        <span className="text-lg font-bold tabular-nums text-slate-800">
                          {entry.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
