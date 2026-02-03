import { useState } from "react";
import { Copy, Lightbulb, SkipForward, X } from "lucide-react";
import type { MultipleChoiceQuestion } from "./types";

interface QuestionModalProps {
  question: MultipleChoiceQuestion;
  onSubmit: (selectedOptionId: string) => void;
  onPass: () => void;
  onClose: () => void;
}

export function QuestionModal({
  question,
  onSubmit,
  onPass,
  onClose,
}: QuestionModalProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = async () => {
    const textToCopy = question.codeSnippet || question.question;
    try {
      await navigator.clipboard.writeText(textToCopy);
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
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-amber-400 rounded-lg border-4 border-amber-600 max-w-2xl w-full shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-slate-700 hover:text-slate-900 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-6">
          {/* Question Section */}
          <div className="bg-amber-300 border-2 border-amber-600 rounded-lg p-4 mb-4">
            <h3 className="text-slate-900 font-bold text-lg mb-2">Question</h3>
            <p className="text-slate-800">{question.question}</p>

            {/* Code Snippet if present */}
            {question.codeSnippet && (
              <pre className="mt-3 bg-slate-900 text-green-400 p-3 rounded-lg text-sm overflow-x-auto font-mono">
                {question.codeSnippet}
              </pre>
            )}
          </div>

          {/* Action Buttons Row */}
          <div className="flex gap-3 mb-4">
            <button
              onClick={handleCopyToClipboard}
              className="flex items-center gap-2 bg-amber-300 border-2 border-amber-600 hover:bg-amber-200 text-slate-800 px-4 py-2 rounded-lg transition-colors"
            >
              <Copy className="w-4 h-4" />
              {copied ? "Copied!" : "Copy to clipboard"}
            </button>

            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-2 bg-amber-300 border-2 border-amber-600 hover:bg-amber-200 text-slate-800 px-4 py-2 rounded-lg transition-colors"
            >
              <Lightbulb className="w-4 h-4" />
              Hint
            </button>

            <button
              onClick={onPass}
              className="flex items-center gap-2 bg-amber-300 border-2 border-amber-600 hover:bg-amber-200 text-slate-800 px-4 py-2 rounded-lg ml-auto transition-colors"
            >
              <SkipForward className="w-4 h-4" />
              Pass
            </button>
          </div>

          {/* Hint Display */}
          {showHint && (
            <div className="bg-blue-100 border-2 border-blue-400 rounded-lg p-3 mb-4">
              <p className="text-blue-800 text-sm">
                <span className="font-bold">💡 Hint:</span> {question.hint}
              </p>
            </div>
          )}

          {/* Multiple Choice Options */}
          <div className="bg-amber-300 border-2 border-amber-600 rounded-lg p-4 mb-4">
            <h3 className="text-slate-900 font-bold text-lg mb-3">
              Multiple Choice
            </h3>
            <div className="space-y-2">
              {question.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedOptionId(option.id)}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                    selectedOptionId === option.id
                      ? "bg-slate-900 text-white border-slate-700"
                      : "bg-amber-200 text-slate-800 border-amber-500 hover:bg-amber-100"
                  }`}
                >
                  <span className="font-bold mr-2">
                    {option.id.toUpperCase()}.
                  </span>
                  {option.text}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!selectedOptionId}
            className={`w-full py-3 rounded-lg font-bold text-lg border-2 transition-all ${
              selectedOptionId
                ? "bg-amber-500 border-amber-700 text-slate-900 hover:bg-amber-600"
                : "bg-amber-300 border-amber-500 text-slate-500 cursor-not-allowed"
            }`}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

export default QuestionModal;
