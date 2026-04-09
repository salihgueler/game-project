import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { listEvents, deleteEvent, type AdminEvent } from "./adminApi";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 10;

/** Parse a UTC timestamp that may lack a trailing Z. */
function parseUtc(iso: string): Date {
  return new Date(iso.endsWith("Z") ? iso : iso + "Z");
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = events.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await listEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (event: AdminEvent) => {
    if (!window.confirm(`Delete event "${event.name}"? This cannot be undone.`))
      return;
    try {
      await deleteEvent(event.id);
      setEvents((prev) => prev.filter((e) => e.id !== event.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-amber-100">Events</h2>
        <button
          onClick={() => navigate("/admin/events/new")}
          className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create New Event
        </button>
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
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          Loading events…
        </div>
      ) : events.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          No events yet. Create one to get started.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-800 text-slate-300 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Theme</th>
                  <th className="px-4 py-3">Access Code</th>
                  <th className="px-4 py-3">Code Expiry</th>
                  <th className="px-4 py-3">Question Bank</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {paged.map((ev) => (
                  <tr
                    key={ev.id}
                    className="hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-slate-100">
                      {ev.name}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{ev.theme}</td>
                    <td className="px-4 py-3">
                      <code className="rounded bg-slate-700 px-2 py-0.5 text-amber-300 text-xs font-mono">
                        {ev.access_code}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {ev.code_expiry ? (
                        parseUtc(ev.code_expiry) < new Date() ? (
                          <span className="text-red-400">
                            Expired{" "}
                            {parseUtc(ev.code_expiry).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-green-400">
                            {parseUtc(ev.code_expiry).toLocaleDateString()}
                          </span>
                        )
                      ) : (
                        <span className="text-slate-500">No expiry</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {ev.question_bank_name ?? "\u2014"}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(ev.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() =>
                            navigate(`/admin/events/${ev.id}/edit`)
                          }
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-700 hover:text-amber-300 transition-colors"
                          aria-label={`Edit ${ev.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ev)}
                          className="rounded p-1.5 text-slate-400 hover:bg-red-900/40 hover:text-red-400 transition-colors"
                          aria-label={`Delete ${ev.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={events.length}
            pageSize={PAGE_SIZE}
          />
        </>
      )}
    </div>
  );
}
