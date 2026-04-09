import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import {
  getEvent,
  updateEvent,
  listBanks,
  type AdminQuestionBank,
} from "./adminApi";

export function EditEvent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [banks, setBanks] = useState<AdminQuestionBank[]>([]);

  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [welcomeText, setWelcomeText] = useState("");
  const [surveyLink, setSurveyLink] = useState("");
  const [codeExpiry, setCodeExpiry] = useState("");
  const [bankId, setBankId] = useState<number>(0);

  useEffect(() => {
    async function load() {
      try {
        const [ev, allBanks] = await Promise.all([
          getEvent(Number(id)),
          listBanks(),
        ]);
        setName(ev.name);
        setTheme(ev.theme);
        setWelcomeText(ev.custom_welcome_text ?? "");
        setSurveyLink(ev.survey_link ?? "");
        setCodeExpiry(ev.code_expiry ? ev.code_expiry.slice(0, 16) : "");
        setBankId(ev.question_bank_id);
        setBanks(allBanks);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load event");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await updateEvent(Number(id), {
        name: name.trim(),
        theme: theme.trim(),
        custom_welcome_text: welcomeText.trim() || undefined,
        question_bank_id: bankId,
        survey_link: surveyLink.trim() || undefined,
        code_expiry: codeExpiry ? new Date(codeExpiry).toISOString() : null,
      });
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update event");
    } finally {
      setSaving(false);
    }
  };

  const canSave = name.trim() !== "" && theme.trim() !== "" && bankId > 0;

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" /> Loading event…
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-5">
      <h2 className="text-xl font-bold text-amber-100">Edit Event</h2>

      {error && (
        <div
          className="rounded-md bg-red-900/40 border border-red-700 px-4 py-3 text-sm text-red-300"
          role="alert"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="edit-name"
          className="block text-sm font-medium text-slate-300 mb-1"
        >
          Event Name *
        </label>
        <input
          id="edit-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      <div>
        <label
          htmlFor="edit-theme"
          className="block text-sm font-medium text-slate-300 mb-1"
        >
          Theme *
        </label>
        <input
          id="edit-theme"
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      <div>
        <label
          htmlFor="edit-welcome"
          className="block text-sm font-medium text-slate-300 mb-1"
        >
          Welcome Text
        </label>
        <textarea
          id="edit-welcome"
          value={welcomeText}
          onChange={(e) => setWelcomeText(e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      <div>
        <label
          htmlFor="edit-survey-link"
          className="block text-sm font-medium text-slate-300 mb-1"
        >
          Survey Link
        </label>
        <input
          id="edit-survey-link"
          value={surveyLink}
          onChange={(e) => setSurveyLink(e.target.value)}
          className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          placeholder="https://example.com/survey (shown as QR code to players)"
        />
      </div>

      <div>
        <label
          htmlFor="edit-code-expiry"
          className="block text-sm font-medium text-slate-300 mb-1"
        >
          Code Expiry
        </label>
        <input
          id="edit-code-expiry"
          type="datetime-local"
          value={codeExpiry}
          onChange={(e) => setCodeExpiry(e.target.value)}
          className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
        <p className="mt-1 text-xs text-slate-400">
          Leave empty for no expiration. After this date, the access code will
          stop accepting new players.
        </p>
      </div>

      <div>
        <label
          htmlFor="edit-bank"
          className="block text-sm font-medium text-slate-300 mb-1"
        >
          Question Bank *
        </label>
        <select
          id="edit-bank"
          value={bankId}
          onChange={(e) => setBankId(Number(e.target.value))}
          className="w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        >
          {banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.question_count} questions)
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-between pt-2">
        <button
          onClick={() => navigate("/admin")}
          className="flex items-center gap-2 rounded-md px-4 py-2 text-sm text-slate-300 hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Cancel
        </button>
        <button
          disabled={!canSave || saving}
          onClick={handleSave}
          className="flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-40 transition-colors"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Save className="h-4 w-4" /> Save Changes
            </>
          )}
        </button>
      </div>
    </div>
  );
}
