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
  require_builder_alias: {
    label: "Require Builder Alias",
    description: "Require a valid builder.aws.com alias as the player username",
  },
};

const DANGEROUS_KEYS = new Set(["auto_pass_all_questions"]);

export function GlobalConfig() {
  const [configs, setConfigs] = useState<GlobalConfigItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    key: string;
    newValue: string;
  } | null>(null);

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

  const doUpdate = async (key: string, newValue: string, confirm?: boolean) => {
    setTogglingKey(key);
    setError("");
    try {
      const updated = await updateConfig(key, newValue, confirm);
      setConfigs((prev) => prev.map((c) => (c.key === key ? updated : c)));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update config";
      // If the backend requires confirmation, show the dialog
      if (msg.includes("dangerous operation") || msg.includes("confirm")) {
        setPendingConfirm({ key, newValue });
      } else {
        setError(msg);
      }
    } finally {
      setTogglingKey(null);
    }
  };

  const handleToggle = (key: string, currentValue: string) => {
    const newValue = currentValue.toLowerCase() === "true" ? "false" : "true";
    if (DANGEROUS_KEYS.has(key)) {
      setPendingConfirm({ key, newValue });
    } else {
      doUpdate(key, newValue);
    }
  };

  const handleConfirm = () => {
    if (pendingConfirm) {
      doUpdate(pendingConfirm.key, pendingConfirm.newValue, true);
      setPendingConfirm(null);
    }
  };

  const handleCancelConfirm = () => {
    setPendingConfirm(null);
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

      {/* Confirmation dialog for dangerous config changes */}
      {pendingConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-slate-800 border border-amber-600/50 rounded-lg p-6 max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-bold text-amber-100 mb-2">
              Confirm Change
            </h3>
            <p className="text-sm text-slate-300 mb-4">
              You are about to change{" "}
              <span className="font-mono text-amber-400">
                {pendingConfirm.key}
              </span>{" "}
              to{" "}
              <span className="font-mono text-amber-400">
                {pendingConfirm.newValue}
              </span>
              . This is a sensitive setting. Are you sure?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelConfirm}
                className="px-4 py-2 text-sm rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 text-sm rounded-md bg-amber-600 text-white hover:bg-amber-500 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
