import { useEffect, useState } from "react";
import { Loader2, Trash2, Pencil, Check, X, UserPlus } from "lucide-react";
import {
  listEvents,
  adminGlobalLeaderboard,
  adminEventLeaderboard,
  removeLeaderboardEntry,
  updateLeaderboardScore,
  addLeaderboardEntry,
  type AdminEvent,
  type AdminLeaderboardEntry,
} from "./adminApi";

function formatTime(seconds: number | null): string {
  if (seconds === null) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminLeaderboard() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("global");
  const [entries, setEntries] = useState<AdminLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<number | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editScore, setEditScore] = useState("");
  const [saving, setSaving] = useState(false);

  // Add player form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState("");
  const [addAvatar, setAddAvatar] = useState("🏴‍☠️");
  const [addScore, setAddScore] = useState("");
  const [adding, setAdding] = useState(false);

  // Load events for the dropdown
  useEffect(() => {
    listEvents()
      .then(setEvents)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load events"),
      );
  }, []);

  // Load leaderboard when selection changes
  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      setError("");
      try {
        if (selectedEventId === "global") {
          setEntries(await adminGlobalLeaderboard());
        } else {
          setEntries(await adminEventLeaderboard(Number(selectedEventId)));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load leaderboard",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [selectedEventId]);

  const handleRemove = async (entry: AdminLeaderboardEntry) => {
    const confirmed = window.confirm(
      `Remove ${entry.player_name} (score: ${entry.score}) from the leaderboard?`,
    );
    if (!confirmed) return;

    setRemoving(entry.game_player_id);
    try {
      await removeLeaderboardEntry(entry.game_player_id);
      setEntries((prev) =>
        prev.filter((e) => e.game_player_id !== entry.game_player_id),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove entry");
    } finally {
      setRemoving(null);
    }
  };

  const startEdit = (entry: AdminLeaderboardEntry) => {
    setEditingId(entry.game_player_id);
    setEditScore(String(entry.score));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditScore("");
  };

  const saveEdit = async (gamePlayerId: number) => {
    const parsed = parseInt(editScore, 10);
    if (isNaN(parsed) || parsed < 0) {
      setError("Score must be a non-negative number");
      return;
    }
    setSaving(true);
    try {
      const result = await updateLeaderboardScore(gamePlayerId, parsed);
      setEntries((prev) =>
        prev.map((e) =>
          e.game_player_id === gamePlayerId ? { ...e, score: result.score } : e,
        ),
      );
      setEditingId(null);
      setEditScore("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update score");
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    const name = addName.trim();
    const score = parseInt(addScore, 10);
    if (!name) {
      setError("Player name is required");
      return;
    }
    if (isNaN(score) || score < 0) {
      setError("Score must be a non-negative number");
      return;
    }
    if (selectedEventId === "global") {
      setError("Select a specific event to add a player");
      return;
    }

    setAdding(true);
    try {
      await addLeaderboardEntry({
        event_id: Number(selectedEventId),
        player_name: name,
        avatar: addAvatar || "🏴‍☠️",
        score,
      });
      // Refresh the list
      setEntries(await adminEventLeaderboard(Number(selectedEventId)));
      setShowAddForm(false);
      setAddName("");
      setAddAvatar("🏴‍☠️");
      setAddScore("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add entry");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-amber-100">Leaderboard</h2>
        {selectedEventId !== "global" && (
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="flex items-center gap-1.5 rounded-md bg-amber-600 hover:bg-amber-500 px-3 py-1.5 text-sm font-medium text-white transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            Add Player
          </button>
        )}
      </div>

      {/* Event selector */}
      <div className="mb-4">
        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          aria-label="Select event"
        >
          <option value="global">🌍 Global Leaderboard</option>
          {events.map((ev) => (
            <option key={ev.id} value={String(ev.id)}>
              {ev.name}
            </option>
          ))}
        </select>
        {!loading && (
          <span className="ml-3 text-xs text-slate-400">
            {entries.length} entries
          </span>
        )}
      </div>

      {/* Add player form */}
      {showAddForm && selectedEventId !== "global" && (
        <div className="mb-4 rounded-lg border border-slate-600 bg-slate-800/60 p-4">
          <h3 className="text-sm font-medium text-slate-200 mb-3">
            Add Player to Leaderboard
          </h3>
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label
                htmlFor="add-name"
                className="block text-xs text-slate-400 mb-1"
              >
                Player Name
              </label>
              <input
                id="add-name"
                type="text"
                value={addName}
                onChange={(e) => setAddName(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none w-48"
                placeholder="Player name"
              />
            </div>
            <div>
              <label
                htmlFor="add-avatar"
                className="block text-xs text-slate-400 mb-1"
              >
                Avatar
              </label>
              <input
                id="add-avatar"
                type="text"
                value={addAvatar}
                onChange={(e) => setAddAvatar(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none w-20"
              />
            </div>
            <div>
              <label
                htmlFor="add-score"
                className="block text-xs text-slate-400 mb-1"
              >
                Score
              </label>
              <input
                id="add-score"
                type="number"
                min={0}
                value={addScore}
                onChange={(e) => setAddScore(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none w-24"
                placeholder="0"
              />
            </div>
            <button
              onClick={handleAdd}
              disabled={adding}
              className="flex items-center gap-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white transition-colors disabled:opacity-50"
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Add
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="rounded-md bg-slate-700 hover:bg-slate-600 px-3 py-1.5 text-sm text-slate-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          className="mb-4 rounded-md bg-red-900/40 border border-red-700 px-4 py-3 text-sm text-red-300"
          role="alert"
        >
          {error}
          <button
            onClick={() => setError("")}
            className="ml-2 text-red-400 hover:text-red-200"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading leaderboard…
        </div>
      ) : entries.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          No leaderboard entries yet.
        </p>
      ) : (
        <div className="rounded-lg border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800/80 text-slate-300 text-left">
                <th className="px-4 py-2 font-medium w-10">#</th>
                <th className="px-4 py-2 font-medium">Player</th>
                {selectedEventId === "global" && (
                  <th className="px-4 py-2 font-medium">Event</th>
                )}
                <th className="px-4 py-2 font-medium text-right">Score</th>
                <th className="px-4 py-2 font-medium text-right">Time</th>
                <th className="px-4 py-2 font-medium">Completed</th>
                <th className="px-4 py-2 font-medium w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {entries.map((entry, idx) => (
                <tr
                  key={entry.game_player_id}
                  className="hover:bg-slate-800/40"
                >
                  <td className="px-4 py-2 text-slate-500 text-xs">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-2">
                    <span className="mr-2">{entry.avatar}</span>
                    <span className="text-slate-100">{entry.player_name}</span>
                  </td>
                  {selectedEventId === "global" && (
                    <td className="px-4 py-2 text-slate-400 text-xs">
                      {entry.event_name}
                    </td>
                  )}
                  <td className="px-4 py-2 text-right">
                    {editingId === entry.game_player_id ? (
                      <input
                        type="number"
                        min={0}
                        value={editScore}
                        onChange={(e) => setEditScore(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(entry.game_player_id);
                          if (e.key === "Escape") cancelEdit();
                        }}
                        className="w-20 rounded border border-amber-500 bg-slate-700 px-2 py-0.5 text-right text-sm text-amber-300 font-mono focus:outline-none"
                        autoFocus
                        aria-label={`Edit score for ${entry.player_name}`}
                      />
                    ) : (
                      <span className="font-mono text-amber-300">
                        {entry.score}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-400 text-xs">
                    {formatTime(entry.time_taken_seconds)}
                  </td>
                  <td className="px-4 py-2 text-slate-400 text-xs">
                    {formatDate(entry.completed_at)}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-1">
                      {editingId === entry.game_player_id ? (
                        <>
                          <button
                            onClick={() => saveEdit(entry.game_player_id)}
                            disabled={saving}
                            className="p-1 rounded text-emerald-400 hover:bg-emerald-900/30 transition-colors disabled:opacity-40"
                            title="Save"
                            aria-label={`Save score for ${entry.player_name}`}
                          >
                            {saving ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                            title="Cancel"
                            aria-label="Cancel editing"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(entry)}
                            className="p-1 rounded text-slate-500 hover:text-amber-400 hover:bg-amber-900/30 transition-colors"
                            title="Edit score"
                            aria-label={`Edit score for ${entry.player_name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleRemove(entry)}
                            disabled={removing === entry.game_player_id}
                            className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-900/30 transition-colors disabled:opacity-40"
                            title="Remove from leaderboard"
                            aria-label={`Remove ${entry.player_name} from leaderboard`}
                          >
                            {removing === entry.game_player_id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
