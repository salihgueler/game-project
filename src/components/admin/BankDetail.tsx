import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Loader2, Check } from "lucide-react";
import {
  getBank,
  listBankQuestions,
  listQuestions,
  assignQuestions,
  unassignQuestions,
  type AdminQuestionBank,
  type AdminQuestion,
} from "./adminApi";
import { Pagination } from "./Pagination";

const PAGE_SIZE = 15;

export function BankDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const bankId = Number(id);

  const [bank, setBank] = useState<AdminQuestionBank | null>(null);
  const [assigned, setAssigned] = useState<AdminQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // add-questions mode
  const [showAdd, setShowAdd] = useState(false);
  const [unassigned, setUnassigned] = useState<AdminQuestion[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loadingAll, setLoadingAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [addLanguageFilter, setAddLanguageFilter] = useState("");
  const [addCategoryFilter, setAddCategoryFilter] = useState("");
  const [addDifficultyFilter, setAddDifficultyFilter] = useState("");

  const addLanguages = useMemo(() => {
    const langs = new Set<string>();
    for (const q of unassigned) {
      if (q.code_programming_language) langs.add(q.code_programming_language);
    }
    return Array.from(langs).sort();
  }, [unassigned]);

  const filteredUnassigned = useMemo(() => {
    let qs = unassigned;
    if (addLanguageFilter) {
      qs = qs.filter((q) => q.code_programming_language === addLanguageFilter);
    }
    if (addCategoryFilter) {
      qs = qs.filter((q) => q.category === addCategoryFilter);
    }
    if (addDifficultyFilter) {
      qs = qs.filter((q) => q.difficulty === addDifficultyFilter);
    }
    return qs;
  }, [unassigned, addLanguageFilter, addCategoryFilter, addDifficultyFilter]);

  const totalPages = Math.max(1, Math.ceil(assigned.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = assigned.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const [b, qs] = await Promise.all([
        getBank(bankId),
        listBankQuestions(bankId),
      ]);
      setBank(b);
      setAssigned(qs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bank");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const openAddPanel = async () => {
    setShowAdd(true);
    setLoadingAll(true);
    try {
      const all = await listQuestions();
      const assignedIds = new Set(assigned.map((q) => q.id));
      setUnassigned(all.filter((q) => !assignedIds.has(q.id)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load questions");
    } finally {
      setLoadingAll(false);
    }
  };

  const handleAssign = async () => {
    if (selectedIds.size === 0) return;
    setSaving(true);
    setError("");
    try {
      await assignQuestions(bankId, Array.from(selectedIds));
      setShowAdd(false);
      setSelectedIds(new Set());
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to assign questions",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (questionId: number) => {
    setError("");
    try {
      await unassignQuestions(bankId, [questionId]);
      setAssigned((prev) => prev.filter((q) => q.id !== questionId));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove question",
      );
    }
  };

  const toggleQuestion = (qId: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => navigate("/admin/banks")}
        className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Banks
      </button>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-amber-100">{bank?.name}</h2>
        {!showAdd && (
          <button
            onClick={openAddPanel}
            className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add Questions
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

      {/* Add Questions Panel */}
      {showAdd && (
        <div className="mb-6 rounded-lg border border-slate-700 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-amber-200">
              Select questions to add
            </h3>
            {!loadingAll && unassigned.length > 0 && (
              <button
                onClick={() => {
                  if (selectedIds.size === filteredUnassigned.length) {
                    setSelectedIds(new Set());
                  } else {
                    setSelectedIds(
                      new Set(filteredUnassigned.map((q) => q.id)),
                    );
                  }
                }}
                className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
              >
                {selectedIds.size === filteredUnassigned.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
            )}
          </div>
          {!loadingAll && unassigned.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              <select
                value={addCategoryFilter}
                onChange={(e) => setAddCategoryFilter(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                <option value="Coding">Coding</option>
                <option value="General">General</option>
                <option value="MultipleChoice">MultipleChoice</option>
              </select>
              <select
                value={addDifficultyFilter}
                onChange={(e) => setAddDifficultyFilter(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                aria-label="Filter by difficulty"
              >
                <option value="">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Hard">Hard</option>
              </select>
              {addLanguages.length > 0 && (
                <select
                  value={addLanguageFilter}
                  onChange={(e) => setAddLanguageFilter(e.target.value)}
                  className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  aria-label="Filter by language"
                >
                  <option value="">All Languages</option>
                  {addLanguages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
          {loadingAll ? (
            <div className="flex items-center gap-2 py-4 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading…
            </div>
          ) : unassigned.length === 0 ? (
            <p className="text-slate-500 text-sm py-2">
              All questions are already assigned to this bank.
            </p>
          ) : filteredUnassigned.length === 0 ? (
            <p className="text-slate-500 text-sm py-2">
              No questions match the selected filter.
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-700">
              {filteredUnassigned.map((q) => (
                <label
                  key={q.id}
                  className="flex items-start gap-3 px-2 py-2 hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(q.id)}
                    onChange={() => toggleQuestion(q.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-500 text-amber-500 focus:ring-amber-500"
                  />
                  <div className="min-w-0 text-sm">
                    <span className="font-medium text-slate-100">
                      #{q.question_number}
                    </span>{" "}
                    <span className="text-slate-400">
                      {q.category} · {q.difficulty}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {q.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}
          <div className="flex justify-end gap-2 mt-3">
            <button
              onClick={() => {
                setShowAdd(false);
                setSelectedIds(new Set());
                setAddLanguageFilter("");
                setAddCategoryFilter("");
                setAddDifficultyFilter("");
              }}
              className="rounded-md px-3 py-1.5 text-sm text-slate-300 hover:text-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              disabled={saving || selectedIds.size === 0}
              onClick={handleAssign}
              className="flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-40 transition-colors"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Check className="h-4 w-4" /> Assign{" "}
                  {selectedIds.size > 0 && `(${selectedIds.size})`}
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Assigned Questions List */}
      {assigned.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          No questions assigned to this bank yet.
        </p>
      ) : (
        <>
          <div className="rounded-lg border border-slate-700 divide-y divide-slate-700">
            {paged.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-slate-100">
                      #{q.question_number}
                    </span>
                    <span className="rounded bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">
                      {q.category}
                    </span>
                    <span className="rounded bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">
                      {q.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    {q.description}
                  </p>
                </div>
                <button
                  onClick={() => handleRemove(q.id)}
                  className="shrink-0 rounded p-1.5 text-slate-400 hover:bg-red-900/40 hover:text-red-400 transition-colors"
                  aria-label={`Remove question #${q.question_number}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={assigned.length}
            pageSize={PAGE_SIZE}
          />
        </>
      )}
    </div>
  );
}
