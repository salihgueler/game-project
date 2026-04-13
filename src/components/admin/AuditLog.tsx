import { useEffect, useState } from "react";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { listAuditLogs, type AuditLogResponse } from "./adminApi";

const PAGE_SIZE = 25;

const ACTION_COLORS: Record<string, string> = {
  create: "bg-green-700/40 text-green-300",
  update: "bg-blue-700/40 text-blue-300",
  delete: "bg-red-700/40 text-red-300",
  delete_all: "bg-red-700/40 text-red-300",
  config_change: "bg-amber-700/40 text-amber-300",
  import: "bg-purple-700/40 text-purple-300",
  login: "bg-cyan-700/40 text-cyan-300",
  game_end: "bg-slate-700/40 text-slate-300",
};

function ActionBadge({ action }: { action: string }) {
  const cls = ACTION_COLORS[action] ?? "bg-slate-700/40 text-slate-300";
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${cls}`}
    >
      {action}
    </span>
  );
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function parseDetails(raw: string | null): Record<string, string> | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuditLog() {
  const [data, setData] = useState<AuditLogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [offset, setOffset] = useState(0);

  // Filters
  const [actionFilter, setActionFilter] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [actorFilter, setActorFilter] = useState("");

  const fetchLogs = async (newOffset: number) => {
    setLoading(true);
    setError("");
    try {
      const result = await listAuditLogs({
        action: actionFilter || undefined,
        resource_type: resourceFilter || undefined,
        actor: actorFilter || undefined,
        limit: PAGE_SIZE,
        offset: newOffset,
      });
      setData(result);
      setOffset(newOffset);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load audit logs",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionFilter, resourceFilter, actorFilter]);

  const hasNext = data ? offset + PAGE_SIZE < data.total : false;
  const hasPrev = offset > 0;

  return (
    <div>
      <h2 className="text-2xl font-bold text-amber-100 mb-6">Audit Log</h2>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          aria-label="Filter by action"
        >
          <option value="">All actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="delete_all">Delete All</option>
          <option value="config_change">Config Change</option>
          <option value="import">Import</option>
        </select>
        <select
          value={resourceFilter}
          onChange={(e) => setResourceFilter(e.target.value)}
          className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          aria-label="Filter by resource"
        >
          <option value="">All resources</option>
          <option value="event">Event</option>
          <option value="question">Question</option>
          <option value="config">Config</option>
          <option value="bank">Bank</option>
        </select>
        <input
          type="text"
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          placeholder="Filter by actor…"
          className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none w-48"
          aria-label="Filter by actor"
        />
        {data && (
          <span className="self-center text-xs text-slate-400">
            {data.total} total entries
          </span>
        )}
      </div>

      {error && (
        <div
          className="mb-4 rounded-md bg-red-900/40 border border-red-700 px-4 py-3 text-sm text-red-300"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading audit logs…
        </div>
      ) : !data || data.entries.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          No audit log entries found.
        </p>
      ) : (
        <>
          <div className="rounded-lg border border-slate-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-800/80 text-slate-300 text-left">
                  <th className="px-4 py-2 font-medium">Time</th>
                  <th className="px-4 py-2 font-medium">Actor</th>
                  <th className="px-4 py-2 font-medium">Action</th>
                  <th className="px-4 py-2 font-medium">Resource</th>
                  <th className="px-4 py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {data.entries.map((entry) => {
                  const details = parseDetails(entry.details);
                  return (
                    <tr key={entry.id} className="hover:bg-slate-800/40">
                      <td className="px-4 py-2 text-slate-400 whitespace-nowrap text-xs">
                        {formatTimestamp(entry.timestamp)}
                      </td>
                      <td className="px-4 py-2 text-slate-200 text-xs truncate max-w-[180px]">
                        {entry.actor}
                      </td>
                      <td className="px-4 py-2">
                        <ActionBadge action={entry.action} />
                      </td>
                      <td className="px-4 py-2 text-slate-300 text-xs">
                        <span className="font-mono">{entry.resource_type}</span>
                        {entry.resource_id && (
                          <span className="text-slate-500 ml-1">
                            #{entry.resource_id}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-slate-400 text-xs truncate max-w-[250px]">
                        {details
                          ? Object.entries(details)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(", ")
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-slate-400">
              Showing {offset + 1}–{Math.min(offset + PAGE_SIZE, data.total)} of{" "}
              {data.total}
            </span>
            <div className="flex gap-2">
              <button
                disabled={!hasPrev}
                onClick={() => fetchLogs(Math.max(0, offset - PAGE_SIZE))}
                className="flex items-center gap-1 rounded-md bg-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-600 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="h-3 w-3" /> Prev
              </button>
              <button
                disabled={!hasNext}
                onClick={() => fetchLogs(offset + PAGE_SIZE)}
                className="flex items-center gap-1 rounded-md bg-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-600 disabled:opacity-40 transition-colors"
              >
                Next <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
