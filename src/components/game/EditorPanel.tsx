import { useState } from "react";
import { Copy, Lightbulb, SkipForward, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    try {
      await navigator.clipboard.writeText(code);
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
    <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
      {/* Left: Editor */}
      <div className="flex-1 basis-1/2 flex flex-col min-h-0">
        <Card className="bg-amber-400 border-amber-500 flex-1 flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 text-lg">
              {isCoding ? "Code Editor" : "Your Answer"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={
                isCoding
                  ? "Write your code here..."
                  : (question as GeneralKnowledgeQuestion).placeholder ||
                    "Type your answer here..."
              }
              className={`flex-1 w-full p-4 rounded-lg border-2 border-amber-500 bg-amber-200 text-slate-900 resize-none focus:outline-none focus:border-slate-900 ${
                isCoding ? "font-mono text-sm" : "text-base"
              }`}
              spellCheck={!isCoding}
            />
            {isCoding && (
              <div className="mt-3 text-xs text-slate-700">
                Language: {(question as CodingQuestion).language}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right: Question Panel */}
      <div className="flex-1 basis-1/2 flex flex-col gap-4">
        {/* Question Card */}
        <Card className="bg-amber-400 border-amber-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-900 text-lg">
              {tileTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-800 text-sm">{question.question}</p>
            {isCoding && (
              <>
                <div className="mt-3 p-3 bg-slate-900 rounded-lg">
                  <p className="text-slate-400 text-xs mb-2">
                    Expected behavior:
                  </p>
                  <p className="text-green-400 text-sm font-mono">
                    {(question as CodingQuestion).expectedOutput}
                  </p>
                </div>
                <div className="mt-3">
                  <p className="text-slate-700 text-xs font-medium mb-2">
                    Test Cases:
                  </p>
                  <div className="space-y-1">
                    {(question as CodingQuestion).testCases.map((tc, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-amber-200 p-2 rounded font-mono"
                      >
                        <span className="text-slate-600">{tc.input}</span>
                        <span className="text-slate-500"> → </span>
                        <span className="text-slate-900">
                          {tc.expectedOutput}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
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
            onClick={() => setShowHint(!showHint)}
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

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!code.trim()}
          className={`w-full py-3 rounded-lg font-bold border-2 transition-all flex items-center justify-center gap-2 ${
            code.trim()
              ? "bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
              : "bg-amber-300 border-amber-500 text-slate-500 cursor-not-allowed"
          }`}
        >
          <Play className="w-4 h-4" />
          Submit Answer
        </button>
      </div>
    </div>
  );
}

export default EditorPanel;
