import { useState } from "react";
import { Copy, Lightbulb, SkipForward, Play } from "lucide-react";
import { CodeEditor } from "./CodeEditor";
import type { CodingQuestion, GeneralKnowledgeQuestion } from "./types";

interface EditorPanelProps {
  question: CodingQuestion | GeneralKnowledgeQuestion;
  tileTitle: string;
  onSubmit: (answer: string) => void;
  onPass: () => void;
}

export function EditorPanel({
  question,
  tileTitle,
  onSubmit,
  onPass,
}: EditorPanelProps) {
  const isCoding = question.type === "coding";
  const [code, setCode] = useState(
    isCoding ? (question as CodingQuestion).starterCode : "",
  );
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = async () => {
    let textToCopy = question.question;
    if (isCoding) {
      const codingQ = question as CodingQuestion;
      textToCopy += "\n\nExpected output: " + codingQ.expectedOutput;
      textToCopy +=
        "\n\nTest Cases:\n" +
        codingQ.testCases
          .map((tc) => `${tc.input} → ${tc.expectedOutput}`)
          .join("\n");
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
      onSubmit(code);
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
      {/* Left: Editor */}
      <div className="flex-1 basis-1/2 flex flex-col min-h-0">
        <div className="golden-panel rounded-lg p-4 flex-1 flex flex-col">
          <h3 className="text-stone-900 text-lg font-bold mb-3">
            {isCoding ? "Code Editor" : "Your Answer"}
          </h3>
          <div className="flex-1 flex flex-col min-h-0">
            {isCoding ? (
              <CodeEditor
                value={code}
                onChange={setCode}
                language={(question as CodingQuestion).language}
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
                className="flex-1 w-full p-4 rounded-md text-stone-900 text-base leading-relaxed resize-none focus:outline-none"
                style={{
                  backgroundColor: "rgba(26,18,8,0.08)",
                  border: "2px solid rgba(26,18,8,0.2)",
                }}
                spellCheck={true}
              />
            )}
            {isCoding && (
              <div className="mt-2 text-sm text-stone-700">
                Language:{" "}
                <span className="font-medium">
                  {(question as CodingQuestion).language}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Question Panel */}
      <div className="flex-1 basis-1/2 flex flex-col gap-3">
        {/* Question */}
        <div className="golden-panel rounded-lg p-4">
          <h3 className="text-stone-900 text-lg font-bold mb-2">{tileTitle}</h3>
          <p className="text-stone-800 text-sm leading-relaxed">
            {question.question}
          </p>
          {isCoding && (
            <>
              <div
                className="mt-3 p-3 rounded-md"
                style={{ backgroundColor: "#1a1208" }}
              >
                <p className="text-stone-500 text-xs mb-1">
                  Expected behavior:
                </p>
                <p className="text-green-400 text-sm font-mono">
                  {(question as CodingQuestion).expectedOutput}
                </p>
              </div>
              <div className="mt-3">
                <p className="text-stone-700 text-xs font-medium mb-2">
                  Test Cases:
                </p>
                <div className="space-y-1.5">
                  {(question as CodingQuestion).testCases.map((tc, idx) => (
                    <div
                      key={idx}
                      className="text-xs p-2 rounded-md font-mono"
                      style={{ backgroundColor: "rgba(26,18,8,0.08)" }}
                    >
                      <span className="text-stone-600">{tc.input}</span>
                      <span className="text-stone-500"> → </span>
                      <span className="text-stone-900 font-medium">
                        {tc.expectedOutput}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleCopyToClipboard}
            className="medieval-btn flex items-center gap-1.5 px-3 py-2 rounded-md text-sm"
          >
            <Copy className="w-4 h-4" />
            {copied ? "Copied!" : "Copy to clipboard"}
          </button>
          <button
            onClick={() => setShowHint(!showHint)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-bold border-2 transition-colors ${
              showHint
                ? "bg-blue-400 border-blue-600 text-stone-900"
                : "medieval-btn"
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            Hint
          </button>
          <button
            onClick={onPass}
            className="medieval-btn flex items-center gap-1.5 px-3 py-2 rounded-md text-sm ml-auto"
          >
            <SkipForward className="w-4 h-4" />
            Pass
          </button>
        </div>

        {/* Hint */}
        {showHint && (
          <div className="rounded-md p-3 border-2 border-blue-400 bg-blue-50">
            <p className="text-blue-800 text-sm">
              <span className="font-bold">💡 Hint:</span> {question.hint}
            </p>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!code.trim()}
          className={`w-full py-3 rounded-md font-bold text-base border-2 flex items-center justify-center gap-2 transition-all ${
            code.trim()
              ? "medieval-btn medieval-btn--dark"
              : "opacity-50 cursor-not-allowed"
          }`}
          style={
            !code.trim()
              ? {
                  backgroundColor: "rgba(26,18,8,0.15)",
                  borderColor: "rgba(26,18,8,0.2)",
                  color: "#8b7355",
                }
              : undefined
          }
        >
          <Play className="w-5 h-5" />
          Submit
        </button>
      </div>
    </div>
  );
}

export default EditorPanel;
