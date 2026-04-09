import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Copy,
  CheckCircle2,
} from "lucide-react";
import {
  createBank,
  createEvent,
  listQuestions,
  listBanks,
  assignQuestions,
  type AdminQuestion,
  type AdminQuestionBank,
  type AdminEvent,
} from "./adminApi";

type Step = 1 | 2 | 3 | 4;

interface EventFormData {
  name: string;
  welcomeText: string;
  theme: string;
  surveyLink: string;
  codeExpiry: string;
}

const STEP_LABELS: Record<Step, string> = {
  1: "Event Details",
  2: "Question Bank",
  3: "Assign Questions",
  4: "Review & Save",
};

export function CreateEvent() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Step 1
  const [form, setForm] = useState<EventFormData>({
    name: "",
    welcomeText: "",
    theme: "",
    surveyLink: "",
    codeExpiry: "",
  });

  // Step 2
  const [bank, setBank] = useState<AdminQuestionBank | null>(null);
  const [bankMode, setBankMode] = useState<"new" | "existing">("new");
  const [existingBanks, setExistingBanks] = useState<AdminQuestionBank[]>([]);
  const [selectedBankId, setSelectedBankId] = useState<number>(0);
  const [loadingBanks, setLoadingBanks] = useState(false);

  // Step 3
  const [allQuestions, setAllQuestions] = useState<AdminQuestion[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [languageFilter, setLanguageFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");

  const availableLanguages = useMemo(() => {
    const langs = new Set<string>();
    for (const q of allQuestions) {
      if (q.code_programming_language) langs.add(q.code_programming_language);
    }
    return Array.from(langs).sort();
  }, [allQuestions]);

  const filteredQuestions = useMemo(() => {
    let qs = allQuestions;
    if (languageFilter) {
      qs = qs.filter((q) => q.code_programming_language === languageFilter);
    }
    if (categoryFilter) {
      qs = qs.filter((q) => q.category === categoryFilter);
    }
    if (difficultyFilter) {
      qs = qs.filter((q) => q.difficulty === difficultyFilter);
    }
    return qs;
  }, [allQuestions, languageFilter, categoryFilter, difficultyFilter]);

  // Step 4 — success
  const [createdEvent, setCreatedEvent] = useState<AdminEvent | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const canAdvanceStep1 = form.name.trim() !== "" && form.theme.trim() !== "";

  // Fetch existing banks when moving to step 2
  const goToStep2 = async () => {
    setStep(2);
    setLoadingBanks(true);
    try {
      const banks = await listBanks();
      setExistingBanks(banks);
      if (banks.length > 0 && selectedBankId === 0) {
        setSelectedBankId(banks[0].id);
      }
    } catch {
      // non-critical, user can still create a new bank
    } finally {
      setLoadingBanks(false);
    }
  };

  // Step 2: use existing bank
  const handleUseExistingBank = async () => {
    const chosen = existingBanks.find((b) => b.id === selectedBankId);
    if (!chosen) return;
    setBank(chosen);
    setStep(4);
  };

  // Step 2: create bank
  const handleCreateBank = async () => {
    setSaving(true);
    setError("");
    try {
      const newBank = await createBank(form.name.trim());
      setBank(newBank);
      setStep(3);
      // pre-fetch questions
      setLoadingQuestions(true);
      const qs = await listQuestions();
      setAllQuestions(qs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create bank");
    } finally {
      setSaving(false);
      setLoadingQuestions(false);
    }
  };

  // Step 3 → 4: assign selected questions then move to review
  const handleAssignAndReview = async () => {
    if (selectedIds.size > 0 && bank) {
      setSaving(true);
      setError("");
      try {
        await assignQuestions(bank.id, Array.from(selectedIds));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to assign questions",
        );
        setSaving(false);
        return;
      }
      setSaving(false);
    }
    setStep(4);
  };

  // Step 4: create event
  const handleSaveEvent = async () => {
    if (!bank) return;
    setSaving(true);
    setError("");
    try {
      const ev = await createEvent({
        name: form.name.trim(),
        theme: form.theme.trim(),
        question_bank_id: bank.id,
        custom_welcome_text: form.welcomeText.trim() || undefined,
        survey_link: form.surveyLink.trim() || undefined,
        code_expiry: form.codeExpiry
          ? new Date(form.codeExpiry).toISOString()
          : undefined,
      });
      setCreatedEvent(ev);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create event");
    } finally {
      setSaving(false);
    }
  };

  const toggleQuestion = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyAccessCode = async () => {
    if (!createdEvent) return;
    await navigator.clipboard.writeText(createdEvent.access_code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  // ---- Render helpers ----

  const selectedQuestions = allQuestions.filter((q) => selectedIds.has(q.id));

  return (
    <div className="max-w-3xl">
      {/* Stepper */}
      <div className="flex items-center gap-2 mb-8">
        {([1, 2, 3, 4] as Step[]).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                s === step
                  ? "bg-amber-600 text-white"
                  : s < step
                    ? "bg-amber-600/30 text-amber-300"
                    : "bg-slate-700 text-slate-400"
              }`}
            >
              {s < step ? <Check className="h-3.5 w-3.5" /> : s}
            </span>
            <span
              className={`text-sm hidden sm:inline ${s === step ? "text-amber-200 font-medium" : "text-slate-500"}`}
            >
              {STEP_LABELS[s]}
            </span>
            {s < 4 && <span className="text-slate-600 mx-1">→</span>}
          </div>
        ))}
      </div>

      {error && (
        <div
          className="mb-4 rounded-md bg-red-900/40 border border-red-700 px-4 py-3 text-sm text-red-300"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* ---- Step 1: Event Details ---- */}
      {step === 1 && (
        <div className="space-y-5">
          <h2 className="text-xl font-bold text-amber-100">Event Details</h2>
          <div>
            <label
              htmlFor="event-name"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Event Name *
            </label>
            <input
              id="event-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="e.g. Pirate Quest 2026"
            />
          </div>
          <div>
            <label
              htmlFor="event-theme"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Theme *
            </label>
            <input
              id="event-theme"
              value={form.theme}
              onChange={(e) => setForm({ ...form, theme: e.target.value })}
              className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="e.g. pirate"
            />
          </div>
          <div>
            <label
              htmlFor="event-welcome"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Welcome Text
            </label>
            <textarea
              id="event-welcome"
              value={form.welcomeText}
              onChange={(e) =>
                setForm({ ...form, welcomeText: e.target.value })
              }
              rows={3}
              className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="Optional welcome message for players"
            />
          </div>
          <div>
            <label
              htmlFor="event-survey-link"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Survey Link
            </label>
            <input
              id="event-survey-link"
              value={form.surveyLink}
              onChange={(e) => setForm({ ...form, surveyLink: e.target.value })}
              className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="https://example.com/survey (shown as QR code to players)"
            />
          </div>
          <div>
            <label
              htmlFor="event-code-expiry"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Code Expiry
            </label>
            <input
              id="event-code-expiry"
              type="datetime-local"
              value={form.codeExpiry}
              onChange={(e) => setForm({ ...form, codeExpiry: e.target.value })}
              className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <p className="mt-1 text-xs text-slate-400">
              Leave empty for no expiration. After this date, the access code
              will stop accepting new players.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => navigate("/admin")}
              className="rounded-md px-4 py-2 text-sm text-slate-300 hover:text-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              disabled={!canAdvanceStep1}
              onClick={goToStep2}
              className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ---- Step 2: Question Bank ---- */}
      {step === 2 && (
        <div className="space-y-5">
          <h2 className="text-xl font-bold text-amber-100">Question Bank</h2>

          <div className="flex gap-3">
            <button
              onClick={() => setBankMode("new")}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                bankMode === "new"
                  ? "bg-amber-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              Create New Bank
            </button>
            <button
              onClick={() => setBankMode("existing")}
              disabled={loadingBanks}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                bankMode === "existing"
                  ? "bg-amber-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              } disabled:opacity-40`}
            >
              Use Existing Bank
            </button>
          </div>

          {bankMode === "new" ? (
            <p className="text-slate-300 text-sm">
              A new question bank named{" "}
              <span className="font-semibold text-amber-300">
                &quot;{form.name.trim()}&quot;
              </span>{" "}
              will be created for this event.
            </p>
          ) : loadingBanks ? (
            <div className="flex items-center gap-2 py-4 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading banks…
            </div>
          ) : existingBanks.length === 0 ? (
            <p className="text-slate-400 text-sm">
              No existing banks found. Create a new one instead.
            </p>
          ) : (
            <div>
              <label
                htmlFor="existing-bank"
                className="block text-sm font-medium text-slate-300 mb-1"
              >
                Select a Question Bank
              </label>
              <select
                id="existing-bank"
                value={selectedBankId}
                onChange={(e) => setSelectedBankId(Number(e.target.value))}
                className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                {existingBanks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.question_count} questions)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(1)}
              className="flex items-center gap-2 rounded-md px-4 py-2 text-sm text-slate-300 hover:text-slate-100 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {bankMode === "new" ? (
              <button
                disabled={saving}
                onClick={handleCreateBank}
                className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40 transition-colors"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Create Bank & Continue <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                disabled={selectedBankId === 0 || existingBanks.length === 0}
                onClick={handleUseExistingBank}
                className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40 transition-colors"
              >
                Use Bank & Continue <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---- Step 3: Assign Questions ---- */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-amber-100">
              Assign Questions
            </h2>
            {!loadingQuestions && allQuestions.length > 0 && (
              <button
                onClick={() => {
                  if (
                    selectedIds.size === filteredQuestions.length &&
                    filteredQuestions.length > 0
                  ) {
                    setSelectedIds(new Set());
                  } else {
                    setSelectedIds(new Set(filteredQuestions.map((q) => q.id)));
                  }
                }}
                className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
              >
                {selectedIds.size === filteredQuestions.length &&
                filteredQuestions.length > 0
                  ? "Deselect All"
                  : "Select All"}
              </button>
            )}
          </div>
          <p className="text-slate-400 text-sm">
            Select questions to include in the{" "}
            <span className="text-amber-300">{bank?.name}</span> bank.
          </p>

          {!loadingQuestions && allQuestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {availableLanguages.length > 0 && (
                <select
                  value={languageFilter}
                  onChange={(e) => setLanguageFilter(e.target.value)}
                  className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  aria-label="Filter by language"
                >
                  <option value="">All Languages</option>
                  {availableLanguages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              )}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                <option value="Coding">Coding</option>
                <option value="General">General</option>
                <option value="MultipleChoice">MultipleChoice</option>
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                aria-label="Filter by difficulty"
              >
                <option value="">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          )}

          {loadingQuestions ? (
            <div className="flex items-center gap-2 py-8 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading questions…
            </div>
          ) : allQuestions.length === 0 ? (
            <p className="text-slate-500 py-4">
              No questions available. You can add them later.
            </p>
          ) : filteredQuestions.length === 0 ? (
            <p className="text-slate-500 py-4">
              No questions match the selected filters.
            </p>
          ) : (
            <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-700 divide-y divide-slate-700">
              {filteredQuestions.map((q) => (
                <label
                  key={q.id}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(q.id)}
                    onChange={() => toggleQuestion(q.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-500 text-amber-500 focus:ring-amber-500"
                  />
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
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {q.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-500">
            {selectedIds.size} question{selectedIds.size !== 1 ? "s" : ""}{" "}
            selected
          </p>

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(2)}
              disabled
              className="flex items-center gap-2 rounded-md px-4 py-2 text-sm text-slate-500 cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              disabled={saving}
              onClick={handleAssignAndReview}
              className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40 transition-colors"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Review <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ---- Step 4: Review & Save ---- */}
      {step === 4 && !createdEvent && (
        <div className="space-y-5">
          <h2 className="text-xl font-bold text-amber-100">Review & Save</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-slate-400">Name</dt>
            <dd className="text-slate-100">{form.name}</dd>
            <dt className="text-slate-400">Theme</dt>
            <dd className="text-slate-100">{form.theme}</dd>
            <dt className="text-slate-400">Welcome Text</dt>
            <dd className="text-slate-100">
              {form.welcomeText || <span className="text-slate-500">—</span>}
            </dd>
            <dt className="text-slate-400">Survey Link</dt>
            <dd className="text-slate-100">
              {form.surveyLink || <span className="text-slate-500">—</span>}
            </dd>
            <dt className="text-slate-400">Code Expiry</dt>
            <dd className="text-slate-100">
              {form.codeExpiry ? (
                new Date(form.codeExpiry).toLocaleString()
              ) : (
                <span className="text-slate-500">No expiration</span>
              )}
            </dd>
            <dt className="text-slate-400">Question Bank</dt>
            <dd className="text-slate-100">{bank?.name}</dd>
            <dt className="text-slate-400">Questions</dt>
            <dd className="text-slate-100">
              {selectedQuestions.length === 0 ? (
                <span className="text-slate-500">None assigned</span>
              ) : (
                <ul className="list-disc list-inside space-y-0.5">
                  {selectedQuestions.map((q) => (
                    <li key={q.id} className="text-slate-300">
                      #{q.question_number} — {q.category} ({q.difficulty})
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </dl>
          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(3)}
              className="flex items-center gap-2 rounded-md px-4 py-2 text-sm text-slate-300 hover:text-slate-100 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              disabled={saving}
              onClick={handleSaveEvent}
              className="flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-40 transition-colors"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Check className="h-4 w-4" /> Create Event
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ---- Success ---- */}
      {createdEvent && (
        <div className="space-y-5 text-center">
          <CheckCircle2 className="h-12 w-12 text-green-400 mx-auto" />
          <h2 className="text-xl font-bold text-amber-100">Event Created</h2>
          <p className="text-slate-300 text-sm">
            Share this access code with players:
          </p>
          <div className="inline-flex items-center gap-2 rounded-lg bg-slate-800 border border-slate-600 px-5 py-3">
            <code className="text-2xl font-mono font-bold text-amber-300 tracking-widest">
              {createdEvent.access_code}
            </code>
            <button
              onClick={copyAccessCode}
              className="rounded p-1 text-slate-400 hover:text-amber-300 transition-colors"
              aria-label="Copy access code"
            >
              {codeCopied ? (
                <Check className="h-5 w-5 text-green-400" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
            </button>
          </div>
          <div className="pt-4">
            <button
              onClick={() => navigate("/admin")}
              className="rounded-md bg-amber-600 px-6 py-2 text-sm font-medium text-white hover:bg-amber-500 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
