import { useState } from "react";
import { Copy, Lightbulb, SkipForward, Play, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CodeEditor } from "./CodeEditor";
import type { CodingQuestion, GeneralKnowledgeQuestion } from "./types";

interface EditorPanelProps {
  question: CodingQuestion | GeneralKnowledgeQuestion;
  tileTitle: string;
  onSubmit: (answer: string, language?: string) => void;
  onPass: () => void;
  initialAnswer?: string;
  submitting?: boolean;
  preferredLanguage?: "java" | "typescript" | "python";
}

export function EditorPanel({
  question,
  tileTitle,
  onSubmit,
  onPass,
  initialAnswer,
  submitting = false,
  preferredLanguage,
}: EditorPanelProps) {
  const isCoding = question.type === "coding";
  const codingQuestion = isCoding ? (question as CodingQuestion) : null;

  // Languages this question offers; default to the player's preferred language
  // when it's available, otherwise the first variant.
  const availableLanguages = codingQuestion?.availableLanguages ?? [];
  const initialLanguage: "java" | "typescript" | "python" =
    codingQuestion &&
    preferredLanguage &&
    availableLanguages.includes(preferredLanguage)
      ? preferredLanguage
      : (availableLanguages[0] ?? codingQuestion?.language ?? "python");

  const [selectedLanguage, setSelectedLanguage] = useState<
    "java" | "typescript" | "python"
  >(initialLanguage);

  // The content (starter code + sample tests) for the selected language.
  const currentVariant =
    codingQuestion?.variants.find((v) => v.language === selectedLanguage) ??
    (codingQuestion
      ? {
          language: codingQuestion.language,
          starterCode: codingQuestion.starterCode,
          expectedOutput: codingQuestion.expectedOutput,
          testCases: codingQuestion.testCases,
        }
      : null);

  const [code, setCode] = useState(
    initialAnswer ?? (currentVariant ? currentVariant.starterCode : ""),
  );
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLanguageChange = (lang: "java" | "typescript" | "python") => {
    setSelectedLanguage(lang);
    // Reset to the chosen language's starter code — code written in another
    // language would not compile against this variant's tests.
    const variant = codingQuestion?.variants.find((v) => v.language === lang);
    setCode(variant?.starterCode ?? "");
  };

  const handleCopyToClipboard = async () => {
    let textToCopy = question.question;
    if (isCoding && currentVariant) {
      textToCopy +=
        "\n\nSample Input:\n" +
        currentVariant.testCases
          .map((tc) => `${tc.input} → ${tc.expectedOutput}`)
          .join("\n");
      textToCopy += "\n\nExpected Output: " + currentVariant.expectedOutput;
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = textToCopy;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleSubmit = () => {
    if (code.trim()) {
      onSubmit(code, isCoding ? selectedLanguage : undefined);
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
      {/* Left: Editor */}
      <div className="w-full lg:flex-1 lg:basis-1/2 flex flex-col min-h-0">
        <Card className="bg-amber-400 border-amber-500 flex-1 flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 text-lg md:text-xl">
              {isCoding ? "Code Editor" : "Your Answer"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col min-h-0">
            {isCoding && (
              <div className="mb-3 flex items-center gap-2">
                <label
                  htmlFor="editor-language"
                  className="text-sm md:text-base font-medium text-slate-800"
                >
                  Language:
                </label>
                {availableLanguages.length > 1 ? (
                  <select
                    id="editor-language"
                    value={selectedLanguage}
                    onChange={(e) =>
                      handleLanguageChange(
                        e.target.value as "java" | "typescript" | "python",
                      )
                    }
                    className="rounded-lg border-2 border-amber-500 bg-amber-200 px-2 py-1 text-sm md:text-base text-slate-900 focus:outline-none focus:border-slate-900"
                  >
                    {availableLanguages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="font-medium text-slate-800">
                    {selectedLanguage}
                  </span>
                )}
              </div>
            )}
            {isCoding ? (
              <CodeEditor
                value={code}
                onChange={setCode}
                language={selectedLanguage}
                placeholder="Write your code here..."
              />
            ) : (
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={
                  (question as GeneralKnowledgeQuestion).placeholder ||
                  "Type your answer here..."
                }
                className="flex-1 w-full p-4 rounded-xl border-2 border-amber-500 bg-amber-200 text-slate-900 text-lg md:text-xl leading-relaxed resize-none focus:outline-none focus:border-slate-900"
                spellCheck={true}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right: Question Panel */}
      <div className="w-full lg:flex-1 lg:basis-1/2 flex flex-col gap-4">
        {/* Question Card */}
        <Card className="bg-amber-400 border-amber-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 text-lg md:text-xl">
              {tileTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-800 text-base md:text-lg leading-relaxed">
              {question.question}
            </p>
            {isCoding && (
              <div className="mt-3 rounded-lg border border-amber-500 bg-amber-300/60 p-3 text-sm md:text-base text-slate-800">
                <span className="font-semibold">
                  Answer format ({selectedLanguage}):{" "}
                </span>
                {selectedLanguage === "java" ? (
                  <>
                    implement{" "}
                    <code className="font-mono">
                      public static String solve(String input)
                    </code>{" "}
                    and return the answer as a String.
                  </>
                ) : (
                  <>
                    assign your answer to a variable named{" "}
                    <code className="font-mono">result</code>.
                  </>
                )}
              </div>
            )}
            {isCoding && currentVariant && (
              <>
                <div className="mt-4">
                  <p className="text-slate-700 text-sm md:text-base font-medium mb-2">
                    Sample Input:
                  </p>
                  <div className="space-y-2">
                    {currentVariant.testCases.map((tc, idx) => (
                      <div
                        key={idx}
                        className="text-sm md:text-base bg-amber-200 p-3 rounded-lg font-mono"
                      >
                        <span className="text-slate-600">{tc.input}</span>
                        <span className="text-slate-500"> → </span>
                        <span className="text-slate-900 font-medium">
                          {tc.expectedOutput}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 p-4 bg-slate-900 rounded-xl">
                  <p className="text-slate-400 text-sm md:text-base mb-2">
                    Expected Output:
                  </p>
                  <p className="text-green-400 text-base md:text-lg font-mono">
                    {currentVariant.expectedOutput}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleCopyToClipboard}
            className="flex items-center gap-2 bg-amber-400 border-2 border-amber-500 hover:bg-amber-300 text-slate-800 px-4 py-2.5 rounded-lg text-sm md:text-base font-medium transition-colors"
          >
            <Copy className="w-4 h-4 md:w-5 md:h-5" />
            {copied ? "Copied!" : "Copy to clipboard"}
          </button>
          <button
            onClick={() => setShowHint(!showHint)}
            className={`flex items-center gap-2 border-2 px-4 py-2.5 rounded-lg text-sm md:text-base font-medium transition-colors ${
              showHint
                ? "bg-blue-400 border-blue-500 text-slate-900"
                : "bg-amber-400 border-amber-500 hover:bg-amber-300 text-slate-800"
            }`}
          >
            <Lightbulb className="w-4 h-4 md:w-5 md:h-5" />
            Hint
          </button>
          <button
            onClick={onPass}
            className="flex items-center gap-2 bg-amber-400 border-2 border-amber-500 hover:bg-amber-300 text-slate-800 px-4 py-2.5 rounded-lg text-sm md:text-base font-medium transition-colors ml-auto"
          >
            <SkipForward className="w-4 h-4 md:w-5 md:h-5" />
            Pass
          </button>
        </div>

        {/* Hint Display */}
        {showHint && (
          <Card className="bg-blue-100 border-blue-400">
            <CardContent className="py-4">
              <p className="text-blue-800 text-base md:text-lg">
                <span className="font-bold">💡 Hint:</span> {question.hint}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!code.trim() || submitting}
          className={`w-full py-4 rounded-xl font-bold text-lg md:text-xl border-2 transition-all flex items-center justify-center gap-2 ${
            code.trim() && !submitting
              ? "bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
              : "bg-amber-300 border-amber-500 text-slate-500 cursor-not-allowed"
          }`}
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" />
          ) : (
            <Play className="w-5 h-5 md:w-6 md:h-6" />
          )}
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </div>
    </div>
  );
}

export default EditorPanel;
