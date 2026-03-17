import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Check, X, Loader2 } from "lucide-react";
import {
  listBanks,
  createBank,
  updateBank,
  deleteBank,
  type AdminQuestionBank,
} from "./adminApi";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 10;

export function QuestionBanks() {
  const navigate = useNavigate();
  const [banks, setBanks] = useState<AdminQuestionBank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(banks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = banks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // inline create
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  // inline edit
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchBanks = async () => {
    try {
      setLoading(true);
      setError("");
      setBanks(await listBanks());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load banks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    setError("");
    try {
      const bank = await createBank(newName.trim());
      setBanks((prev) => [...prev, bank]);
      setNewName("");
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create bank");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!editName.trim()) return;
    setSaving(true);
    setError("");
    try {
      const updated = await updateBank(id, editName.trim());
      setBanks((prev) => prev.map((b) => (b.id === id ? updated : b)));
      setEditId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update bank");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bank: AdminQuestionBank) => {
    if (!window.confirm(`Delete bank "${bank.name}"? This cannot be undone.`))
      return;
    try {
      await deleteBank(bank.id);
      setBanks((prev) => prev.filter((b) => b.id !== bank.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete bank");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-amber-100">Question Banks</h2>
        {!showCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 transition-colors"
          >
            <Plus className="h-4 w-4" /> New Bank
          </button>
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

      {showCreate && (
        <div className="mb-4 flex items-center gap-2">
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="Bank name"
            className="flex-1 rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            disabled={creating || !newName.trim()}
            onClick={handleCreate}
            className="rounded-md bg-green-600 p-2 text-white hover:bg-green-500 disabled:opacity-40 transition-colors"
            aria-label="Confirm create"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => {
              setShowCreate(false);
              setNewName("");
            }}
            className="rounded-md bg-slate-700 p-2 text-slate-300 hover:bg-slate-600 transition-colors"
            aria-label="Cancel create"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading banks…
        </div>
      ) : banks.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          No question banks yet.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-800 text-slate-300 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Questions</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {paged.map((b) => (
                  <tr
                    key={b.id}
                    className="hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-slate-100">
                      {editId === b.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            autoFocus
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleUpdate(b.id)
                            }
                            className="flex-1 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                          />
                          <button
                            disabled={saving}
                            onClick={() => handleUpdate(b.id)}
                            className="text-green-400 hover:text-green-300"
                            aria-label="Save"
                          >
                            {saving ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => setEditId(null)}
                            className="text-slate-400 hover:text-slate-200"
                            aria-label="Cancel edit"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => navigate(`/admin/banks/${b.id}`)}
                          className="text-amber-300 hover:underline"
                        >
                          {b.name}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {b.question_count}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(b.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditId(b.id);
                            setEditName(b.name);
                          }}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-700 hover:text-amber-300 transition-colors"
                          aria-label={`Edit ${b.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(b)}
                          className="rounded p-1.5 text-slate-400 hover:bg-red-900/40 hover:text-red-400 transition-colors"
                          aria-label={`Delete ${b.name}`}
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
            totalItems={banks.length}
            pageSize={PAGE_SIZE}
          />
        </>
      )}
    </div>
  );
}
