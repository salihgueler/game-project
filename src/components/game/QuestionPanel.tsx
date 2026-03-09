import { useState } from "react";
import { Copy, Lightbulb, SkipForward } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  const [removedOptionId, setRemovedOptionId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleHintClick = () => {
    if (!showHint) {
      // First time showing hint — also remove one wrong answer
      const wrongOptions = question.options.filter(
        (opt) => opt.id !== question.correctOptionId,
      );
      if (wrongOptions.length > 0) {
        const randomWrong =
          wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
        setRemovedOptionId(randomWrong.id);
        // If the removed option was selected, clear selection
        if (selectedOptionId === randomWrong.id) {
          setSelectedOptionId(null);
        }
      }
    }
    setShowHint(!showHint);
  };

  const visibleOptions = removedOptionId
    ? question.options.filter((opt) => opt.id !== removedOptionId)
    : question.options;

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
    <div className="flex flex-col gap-4">
      {/* Question Header */}
      <Card className="bg-amber-400 border-amber-500">
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-900 text-lg">{tileTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-800 text-sm">{question.question}</p>
          {question.codeSnippet && (
            <pre className="mt-3 bg-slate-900 text-green-400 p-3 rounded-lg text-xs overflow-x-auto font-mono">
              {question.codeSnippet}
            </pre>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCopyToClipboard}
          className="flex items-center gap-1.5 bg-amber-400 border-2 border-amber-500 hover:bg-amber-300 text-slate-800 px-3 py-2 rounded-lg text-sm transition-colors"
        >
          <Copy className="w-4 h-4" />
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={handleHintClick}
          className={`flex items-center gap-1.5 border-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            showHint
              ? "bg-blue-400 border-blue-500 text-slate-900"
              : "bg-amber-400 border-amber-500 hover:bg-amber-300 text-slate-800"
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          Hint
        </button>
        <button
          onClick={onPass}
          className="flex items-center gap-1.5 bg-amber-400 border-2 border-amber-500 hover:bg-amber-300 text-slate-800 px-3 py-2 rounded-lg text-sm transition-colors ml-auto"
        >
          <SkipForward className="w-4 h-4" />
          Pass
        </button>
      </div>

      {/* Hint Display */}
      {showHint && (
        <Card className="bg-blue-100 border-blue-400">
          <CardContent className="py-3">
            <p className="text-blue-800 text-sm">
              <span className="font-bold">💡 Hint:</span> {question.hint}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Multiple Choice Options */}
      <Card className="bg-amber-400 border-amber-500 flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-900 text-base">
            Select your answer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {visibleOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedOptionId(option.id)}
                className={`w-full text-left p-3 rounded-lg border-2 transition-all text-sm ${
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

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!selectedOptionId}
            className={`w-full mt-4 py-3 rounded-lg font-bold border-2 transition-all ${
              selectedOptionId
                ? "bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
                : "bg-amber-300 border-amber-500 text-slate-500 cursor-not-allowed"
            }`}
          >
            Submit Answer
          </button>
        </CardContent>
      </Card>
    </div>
  );
}

export default QuestionPanel;
