import { useState } from "react";
import { Copy, Lightbulb, SkipForward, CheckCircle } from "lucide-react";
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
    <div className="flex flex-col gap-4">
      {/* Question Card */}
      <Card className="bg-gradient-to-br from-amber-400 to-orange-500 border-0 shadow-xl shadow-amber-500/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-900 text-lg font-bold">
            {tileTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-800 text-sm leading-relaxed">
            {question.question}
          </p>
          {question.codeSnippet && (
            <pre className="mt-4 bg-slate-900 text-green-400 p-4 rounded-xl text-sm overflow-x-auto font-mono shadow-inner">
              {question.codeSnippet}
            </pre>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCopyToClipboard}
          className="flex items-center gap-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 hover:bg-slate-700/50 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <Copy className="w-4 h-4" />
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={() => setShowHint(!showHint)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
            showHint
              ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30"
              : "bg-slate-800/50 backdrop-blur-sm border border-slate-700 hover:bg-slate-700/50 text-white"
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          Hint
        </button>
        <button
          onClick={onPass}
          className="flex items-center gap-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 hover:bg-slate-700/50 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all ml-auto"
        >
          <SkipForward className="w-4 h-4" />
          Pass
        </button>
      </div>

      {/* Hint Display */}
      {showHint && (
        <Card className="bg-cyan-500/20 backdrop-blur-sm border-cyan-500/50">
          <CardContent className="py-4">
            <p className="text-cyan-100 text-sm">
              <span className="font-bold text-cyan-300">💡 Hint:</span>{" "}
              {question.hint}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Multiple Choice Options */}
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 flex-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-white text-base font-medium">
            Select your answer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {question.options.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedOptionId(option.id)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all text-sm group ${
                  selectedOptionId === option.id
                    ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 border-transparent shadow-lg shadow-amber-500/20"
                    : "bg-slate-900/50 text-slate-200 border-slate-700 hover:border-amber-500/50 hover:bg-slate-800/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                      selectedOptionId === option.id
                        ? "bg-slate-900 text-white"
                        : "bg-slate-700 text-slate-300 group-hover:bg-amber-500/20 group-hover:text-amber-400"
                    }`}
                  >
                    {option.id.toUpperCase()}
                  </span>
                  <span className="flex-1">{option.text}</span>
                  {selectedOptionId === option.id && (
                    <CheckCircle className="w-5 h-5 text-slate-900" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!selectedOptionId}
            className={`w-full mt-6 py-4 rounded-xl font-bold text-lg transition-all ${
              selectedOptionId
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:scale-[1.02]"
                : "bg-slate-700 text-slate-500 cursor-not-allowed"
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
