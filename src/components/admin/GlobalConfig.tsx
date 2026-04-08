import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { listConfig, updateConfig, type GlobalConfigItem } from "./adminApi";

const CONFIG_META: Record<string, { label: string; description: string }> = {
  show_correct_answer_on_wrong: {
    label: "Show Correct Answer On Wrong",
    description: "Show the correct answer when a wrong answer is submitted",
  },
  auto_pass_all_questions: {
    label: "Auto Pass All Questions",
    description: "Automatically pass all questions (dev/debug mode)",
  },
};

export function GlobalConfig() {
  const [configs, setConfigs] = useState<GlobalConfigItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingKey, setTogglingKey] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");
        setConfigs(await listConfig());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load config");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleToggle = async (key: string, currentValue: string) => {
    const newValue = currentValue.toLowerCase() === "true" ? "false" : "true";
    setTogglingKey(key);
    setError("");
    try {
      const updated = await updateConfig(key, newValue);
      setConfigs((prev) => prev.map((c) => (c.key === key ? updated : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update config");
    } finally {
      setTogglingKey(null);
    }
  };

  const isOn = (value: string) => value.toLowerCase() === "true";

  return (
    <div>
      <h2 className="text-2xl font-bold text-amber-100 mb-6">
        Global Configuration
      </h2>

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
          <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading
          configuration…
        </div>
      ) : configs.length === 0 ? (
        <p className="text-slate-400 py-8 text-center">
          No configuration settings found.
        </p>
      ) : (
        <div className="rounded-lg border border-slate-700 divide-y divide-slate-700">
          {configs.map((cfg) => {
            const meta = CONFIG_META[cfg.key];
            const toggling = togglingKey === cfg.key;
            const on = isOn(cfg.value);

            return (
              <div
                key={cfg.key}
                className="flex items-center justify-between px-5 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    {meta?.label ?? cfg.key}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {meta?.description ?? cfg.description ?? ""}
                  </p>
                </div>
                <button
                  disabled={toggling}
                  onClick={() => handleToggle(cfg.key, cfg.value)}
                  role="switch"
                  aria-checked={on}
                  aria-label={meta?.label ?? cfg.key}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 ${
                    on ? "bg-blue-600" : "bg-slate-600"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      on ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
