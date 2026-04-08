import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  Save,
  Search,
  ChevronDown,
  ChevronUp,
  Upload,
  AlertTriangle,
} from "lucide-react";
import {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  deleteAllQuestions,
  importQuestions,
  type AdminQuestion,
  type CreateQuestionPayload,
  type UpdateQuestionPayload,
} from "./adminApi";
import { Pagination } from "./Pagination";

type Category = "Coding" | "General" | "MultipleChoice";
type Difficulty = "Easy" | "Moderate" | "Hard";

const CATEGORIES: Category[] = ["Coding", "General", "MultipleChoice"];
const DIFFICULTIES: Difficulty[] = ["Easy", "Moderate", "Hard"];
const PAGE_SIZE = 15;

interface QuestionFormData {
  category: Category;
  difficulty: Difficulty;
  description: string;
  correct_answer: string;
  hint: string;
  options: string;
  code_programming_language: string;
  code_sample_input: string;
  code_sample_output: string;
  code_hidden_input: string;
  code_hidden_output: string;
}

const EMPTY_FORM: QuestionFormData = {
  category: "General",
  difficulty: "Easy",
  description: "",
  correct_answer: "",
  hint: "",
  options: "",
  code_programming_language: "",
  code_sample_input: "",
  code_sample_output: "",
  code_hidden_input: "",
  code_hidden_output: "",
};

function formToPayload(f: QuestionFormData): CreateQuestionPayload {
  const p: CreateQuestionPayload = {
    category: f.category,
    difficulty: f.difficulty,
    description: f.description,
    correct_answer: f.correct_answer,
  };
  if (f.hint) p.hint = f.hint;
  if (f.category === "MultipleChoice" && f.options.trim()) {
    p.options = f.options
      .split("\n")
      .map((o) => o.trim())
      .filter(Boolean);
  }
  if (f.category === "Coding") {
    if (f.code_programming_language)
      p.code_programming_language = f.code_programming_language;
    if (f.code_sample_input) p.code_sample_input = f.code_sample_input;
    if (f.code_sample_output) p.code_sample_output = f.code_sample_output;
    if (f.code_hidden_input) p.code_hidden_input = f.code_hidden_input;
    if (f.code_hidden_output) p.code_hidden_output = f.code_hidden_output;
  }
  return p;
}

function questionToForm(q: AdminQuestion): QuestionFormData {
  return {
    category: q.category,
    difficulty: q.difficulty,
    description: q.description,
    correct_answer: q.correct_answer,
    hint: q.hint ?? "",
    options: q.options?.join("\n") ?? "",
    code_programming_language: q.code_programming_language ?? "",
    code_sample_input: q.code_sample_input ?? "",
    code_sample_output: q.code_sample_output ?? "",
    code_hidden_input: q.code_hidden_input ?? "",
    code_hidden_output: q.code_hidden_output ?? "",
  };
}

export function Questions() {
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // form state
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<QuestionFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // expand row
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // filters
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState<Category | "">("");
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | "">("");
  const [filterLanguage, setFilterLanguage] = useState("");

  // pagination
  const [currentPage, setCurrentPage] = useState(1);

  const languages = useMemo(() => {
    const langs = new Set<string>();
    for (const q of questions) {
      if (q.code_programming_language) langs.add(q.code_programming_language);
    }
    return Array.from(langs).sort();
  }, [questions]);

  const filtered = useMemo(() => {
    let result = questions;
    if (searchText.trim()) {
      const lower = searchText.toLowerCase();
      result = result.filter((q) =>
        q.description.toLowerCase().includes(lower),
      );
    }
    if (filterCategory) {
      result = result.filter((q) => q.category === filterCategory);
    }
    if (filterDifficulty) {
      result = result.filter((q) => q.difficulty === filterDifficulty);
    }
    if (filterLanguage) {
      result = result.filter(
        (q) => q.code_programming_language === filterLanguage,
      );
    }
    return result;
  }, [questions, searchText, filterCategory, filterDifficulty, filterLanguage]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, filterCategory, filterDifficulty, filterLanguage]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError("");
      setQuestions(await listQuestions());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (q: AdminQuestion) => {
    setEditId(q.id);
    setForm(questionToForm(q));
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const [importing, setImporting] = useState(false);

  const handleImportFile = async (file: File) => {
    setImporting(true);
    setError("");
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const questions = Array.isArray(parsed)
        ? (parsed as CreateQuestionPayload[])
        : (parsed as { questions: CreateQuestionPayload[] }).questions;
      if (!Array.isArray(questions)) {
        throw new Error("JSON must be an array or { questions: [...] }");
      }
      await importQuestions(questions);
      await fetchQuestions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to import questions",
      );
    } finally {
      setImporting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (
      !window.confirm(
        `Delete ALL ${questions.length} questions? This cannot be undone.`,
      )
    )
      return;
    setError("");
    try {
      await deleteAllQuestions();
      setQuestions([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete questions",
      );
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      if (editId) {
        const updated = await updateQuestion(
          editId,
          formToPayload(form) as UpdateQuestionPayload,
        );
        setQuestions((prev) =>
          prev.map((q) => (q.id === editId ? updated : q)),
        );
      } else {
        const created = await createQuestion(formToPayload(form));
        setQuestions((prev) => [...prev, created]);
      }
      closeForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save question");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q: AdminQuestion) => {
    if (
      !window.confirm(
        `Delete question #${q.question_number}? This cannot be undone.`,
      )
    )
      return;
    try {
      await deleteQuestion(q.id);
      setQuestions((prev) => prev.filter((x) => x.id !== q.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete question",
      );
    }
  };

  const updateField = <K extends keyof QuestionFormData>(
    key: K,
    value: QuestionFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canSave =
    form.description.trim() !== "" && form.correct_answer.trim() !== "";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-amber-100">Questions</h2>
        {!showForm && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleDeleteAll}
              disabled={questions.length === 0}
              className="flex items-center gap-2 rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-40 transition-colors"
            >
              <AlertTriangle className="h-4 w-4" /> Delete All
            </button>
            <label
              className={`flex items-center gap-2 rounded-md bg-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-600 transition-colors cursor-pointer ${importing ? "opacity-40 pointer-events-none" : ""}`}
            >
              <Upload className="h-4 w-4" />
              {importing ? "Importing…" : "Import JSON"}
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImportFile(file);
                  e.target.value = "";
                }}
              />
            </label>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 transition-colors"
            >
              <Plus className="h-4 w-4" /> New Question
            </button>
          </div>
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

      {/* ---- Filters ---- */}
      {!showForm && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search questions…"
              className="w-full rounded-md border border-slate-600 bg-slate-700 pl-8 pr-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as Category | "")}
            className="rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={filterDifficulty}
            onChange={(e) =>
              setFilterDifficulty(e.target.value as Difficulty | "")
            }
            className="rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            aria-label="Filter by difficulty"
          >
            <option value="">All Difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {languages.length > 0 && (
            <select
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
              className="rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              aria-label="Filter by language"
            >
              <option value="">All Languages</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* ---- Form ---- */}
      {showForm && (
        <div className="mb-6 rounded-lg border border-slate-700 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-amber-200">
              {editId ? "Edit Question" : "New Question"}
            </h3>
            <button
              onClick={closeForm}
              className="text-slate-400 hover:text-slate-200"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="q-category"
                className="block text-xs font-medium text-slate-400 mb-1"
              >
                Category
              </label>
              <select
                id="q-category"
                value={form.category}
                onChange={(e) =>
                  updateField("category", e.target.value as Category)
                }
                className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="q-difficulty"
                className="block text-xs font-medium text-slate-400 mb-1"
              >
                Difficulty
              </label>
              <select
                id="q-difficulty"
                value={form.difficulty}
                onChange={(e) =>
                  updateField("difficulty", e.target.value as Difficulty)
                }
                className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="q-desc"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Description *
            </label>
            <textarea
              id="q-desc"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
              className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="q-answer"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Correct Answer *
            </label>
            <input
              id="q-answer"
              value={form.correct_answer}
              onChange={(e) => updateField("correct_answer", e.target.value)}
              className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="q-hint"
              className="block text-xs font-medium text-slate-400 mb-1"
            >
              Hint
            </label>
            <input
              id="q-hint"
              value={form.hint}
              onChange={(e) => updateField("hint", e.target.value)}
              className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* MultipleChoice fields */}
          {form.category === "MultipleChoice" && (
            <div>
              <label
                htmlFor="q-options"
                className="block text-xs font-medium text-slate-400 mb-1"
              >
                Options (one per line)
              </label>
              <textarea
                id="q-options"
                value={form.options}
                onChange={(e) => updateField("options", e.target.value)}
                rows={4}
                className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          )}

          {/* Coding fields */}
          {form.category === "Coding" && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="q-lang"
                  className="block text-xs font-medium text-slate-400 mb-1"
                >
                  Programming Language
                </label>
                <input
                  id="q-lang"
                  value={form.code_programming_language}
                  onChange={(e) =>
                    updateField("code_programming_language", e.target.value)
                  }
                  placeholder="e.g. Python, Java, TypeScript"
                  className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="q-si"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    Sample Input
                  </label>
                  <textarea
                    id="q-si"
                    value={form.code_sample_input}
                    onChange={(e) =>
                      updateField("code_sample_input", e.target.value)
                    }
                    rows={2}
                    className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="q-so"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    Sample Output
                  </label>
                  <textarea
                    id="q-so"
                    value={form.code_sample_output}
                    onChange={(e) =>
                      updateField("code_sample_output", e.target.value)
                    }
                    rows={2}
                    className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="q-hi"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    Hidden Input
                  </label>
                  <textarea
                    id="q-hi"
                    value={form.code_hidden_input}
                    onChange={(e) =>
                      updateField("code_hidden_input", e.target.value)
                    }
                    rows={2}
                    className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="q-ho"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    Hidden Output
                  </label>
                  <textarea
                    id="q-ho"
                    value={form.code_hidden_output}
                    onChange={(e) =>
                      updateField("code_hidden_output", e.target.value)
                    }
                    rows={2}
                    className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={closeForm}
              className="rounded-md px-3 py-1.5 text-sm text-slate-300 hover:text-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              disabled={!canSave || saving}
              onClick={handleSave}
              className="flex items-center gap-1 rounded-md bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40 transition-colors"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editId ? "Update" : "Create"}
            </button>
          </div>
        </div>
      )}

      {/* ---- Question List ---- */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading questions…
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          {questions.length === 0
            ? "No questions yet."
            : "No questions match your filters."}
        </p>
      ) : (
        <>
          <div className="rounded-lg border border-slate-700 divide-y divide-slate-700">
            {paged.map((q) => (
              <div key={q.id}>
                <div
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 cursor-pointer transition-colors"
                  onClick={() =>
                    setExpandedId(expandedId === q.id ? null : q.id)
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-slate-500 w-8 shrink-0">
                      #{q.question_number}
                    </span>
                    <span className="rounded bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">
                      {q.category}
                    </span>
                    <span className="rounded bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">
                      {q.difficulty}
                    </span>
                    {q.code_programming_language && (
                      <span className="rounded bg-indigo-900/50 px-1.5 py-0.5 text-xs text-indigo-300">
                        {q.code_programming_language}
                      </span>
                    )}
                    <span className="text-sm text-slate-200 truncate">
                      {q.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(q);
                      }}
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-700 hover:text-amber-300 transition-colors"
                      aria-label={`Edit question #${q.question_number}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(q);
                      }}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-900/40 hover:text-red-400 transition-colors"
                      aria-label={`Delete question #${q.question_number}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {expandedId === q.id ? (
                      <ChevronUp className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </div>
                </div>
                {expandedId === q.id && (
                  <div className="px-4 pb-3 text-sm space-y-1 bg-slate-800/30">
                    <p className="text-slate-300 whitespace-pre-wrap">
                      {q.description}
                    </p>
                    <p className="text-slate-500">
                      Banks:{" "}
                      {q.question_banks.length > 0
                        ? q.question_banks.map((b) => b.name).join(", ")
                        : "None"}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
          />
        </>
      )}
    </div>
  );
}
