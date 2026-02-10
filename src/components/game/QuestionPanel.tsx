import { useState } from "react";
import { Copy, Lightbulb, SkipForward } from "lucide-react";
import type { MultipleChoiceQuestion } from "./types";

interface QuestionPanelProps {
  question: MultipleChoiceQuestion;
  tileTitle: string;
  onSubmit: (selectedOptionId: string) => void;
  onPass: () => void;
}

export function QuestionPanel({
  question,
  tileTitle,
  onSubmit,
  onPass,
}: QuestionPanelProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = async () => {
    let textToCopy = question.question;
    if (question.codeSnippet) {
      textToCopy += "\n\n" + question.codeSnippet;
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
    if (selectedOptionId) {
      onSubmit(selectedOptionId);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Question */}
      <div className="golden-panel rounded-lg p-4">
        <h3 className="text-stone-900 text-base font-bold mb-2">{tileTitle}</h3>
        <p className="text-stone-800 text-sm">{question.question}</p>
        {question.codeSnippet && (
          <pre
            className="mt-3 p-3 rounded-md text-green-400 text-xs overflow-x-auto font-mono"
            style={{ backgroundColor: "#1a1208" }}
          >
            {question.codeSnippet}
          </pre>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCopyToClipboard}
          className="medieval-btn flex items-center gap-1.5 px-3 py-2 rounded-md text-sm"
        >
          <Copy className="w-4 h-4" />
          {copied ? "Copied!" : "Copy"}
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
        <div className="rounded-lg p-3 border-2 border-blue-400 bg-blue-50">
          <p className="text-blue-800 text-sm">
            <span className="font-bold">💡 Hint:</span> {question.hint}
          </p>
        </div>
      )}

      {/* Multiple Choice */}
      <div className="golden-panel rounded-lg p-4 flex-1">
        <h4 className="text-stone-900 text-sm font-bold mb-3">
          Select your answer
        </h4>
        <div className="space-y-2">
          {question.options.map((option) => (
            <button
              key={option.id}
              onClick={() => setSelectedOptionId(option.id)}
              className={`w-full text-left p-3 rounded-md border-2 transition-all text-sm ${
                selectedOptionId === option.id
                  ? "text-amber-100 font-medium"
                  : "text-stone-800 hover:opacity-80"
              }`}
              style={
                selectedOptionId === option.id
                  ? { backgroundColor: "#1a1208", borderColor: "#5c3d1e" }
                  : {
                      backgroundColor: "rgba(26,18,8,0.08)",
                      borderColor: "rgba(26,18,8,0.2)",
                    }
              }
            >
              <span className="font-bold mr-2">{option.id.toUpperCase()}.</span>
              {option.text}
            </button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!selectedOptionId}
          className={`w-full mt-4 py-3 rounded-md font-bold border-2 transition-all ${
            selectedOptionId
              ? "medieval-btn medieval-btn--dark"
              : "opacity-50 cursor-not-allowed"
          }`}
          style={
            !selectedOptionId
              ? {
                  backgroundColor: "rgba(26,18,8,0.15)",
                  borderColor: "rgba(26,18,8,0.2)",
                  color: "#8b7355",
                }
              : undefined
          }
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
}

export default QuestionPanel;
