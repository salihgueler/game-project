import { useState, useRef, useEffect } from "react";
import type { KeyboardEvent, ChangeEvent } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: "javascript" | "typescript" | "python";
  placeholder?: string;
}

// Simple syntax highlighting for JavaScript/TypeScript
function highlightCode(code: string, language: string): string {
  if (!code) return "";

  let highlighted = code
    // Escape HTML
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  if (language === "javascript" || language === "typescript") {
    // Keywords
    highlighted = highlighted.replace(
      /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|true|false|null|undefined)\b/g,
      '<span class="text-purple-400">$1</span>',
    );
    // Strings (double and single quotes)
    highlighted = highlighted.replace(
      /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g,
      '<span class="text-green-400">$1</span>',
    );
    // Numbers
    highlighted = highlighted.replace(
      /\b(\d+\.?\d*)\b/g,
      '<span class="text-amber-400">$1</span>',
    );
    // Comments
    highlighted = highlighted.replace(
      /(\/\/.*$)/gm,
      '<span class="text-slate-500 italic">$1</span>',
    );
    // Function names
    highlighted = highlighted.replace(
      /\b([a-zA-Z_]\w*)\s*\(/g,
      '<span class="text-cyan-400">$1</span>(',
    );
  } else if (language === "python") {
    // Python keywords
    highlighted = highlighted.replace(
      /\b(def|return|if|elif|else|for|while|in|not|and|or|True|False|None|class|import|from|as|try|except|finally|raise|with|lambda|pass|break|continue|global|nonlocal)\b/g,
      '<span class="text-purple-400">$1</span>',
    );
    // Strings
    highlighted = highlighted.replace(
      /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g,
      '<span class="text-green-400">$1</span>',
    );
    // Numbers
    highlighted = highlighted.replace(
      /\b(\d+\.?\d*)\b/g,
      '<span class="text-amber-400">$1</span>',
    );
    // Comments
    highlighted = highlighted.replace(
      /(#.*$)/gm,
      '<span class="text-slate-500 italic">$1</span>',
    );
  }

  return highlighted;
}

export function CodeEditor({
  value,
  onChange,
  language,
  placeholder,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const [lineCount, setLineCount] = useState(1);

  // Update line count when value changes
  useEffect(() => {
    const lines = value.split("\n").length;
    setLineCount(Math.max(lines, 10)); // Minimum 10 lines shown
  }, [value]);

  // Sync scroll between textarea and highlight overlay
  const handleScroll = () => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Handle tab key for indentation
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const tabSpaces = "  "; // 2 spaces for tab

      if (e.shiftKey) {
        // Shift+Tab: Remove indentation
        const beforeCursor = value.substring(0, start);
        const lineStart = beforeCursor.lastIndexOf("\n") + 1;
        const lineContent = value.substring(lineStart, start);

        if (lineContent.startsWith(tabSpaces)) {
          const newValue =
            value.substring(0, lineStart) +
            value.substring(lineStart + tabSpaces.length);
          onChange(newValue);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd =
              start - tabSpaces.length;
          }, 0);
        }
      } else {
        // Tab: Add indentation
        const newValue =
          value.substring(0, start) + tabSpaces + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd =
            start + tabSpaces.length;
        }, 0);
      }
    } else if (e.key === "Enter") {
      // Auto-indent on Enter
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const beforeCursor = value.substring(0, start);
      const lineStart = beforeCursor.lastIndexOf("\n") + 1;
      const currentLine = beforeCursor.substring(lineStart);

      // Get leading whitespace from current line
      const leadingWhitespace = currentLine.match(/^(\s*)/)?.[1] || "";

      // Check if line ends with { or : for extra indent
      const trimmedLine = currentLine.trimEnd();
      const needsExtraIndent =
        trimmedLine.endsWith("{") || trimmedLine.endsWith(":");
      const extraIndent = needsExtraIndent ? "  " : "";

      const newValue =
        value.substring(0, start) +
        "\n" +
        leadingWhitespace +
        extraIndent +
        value.substring(start);
      onChange(newValue);
      setTimeout(() => {
        const newPos =
          start + 1 + leadingWhitespace.length + extraIndent.length;
        textarea.selectionStart = textarea.selectionEnd = newPos;
      }, 0);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="flex-1 flex rounded-xl overflow-hidden border-2 border-amber-500 bg-slate-900">
      {/* Line numbers */}
      <div className="bg-slate-800 text-slate-500 text-right py-4 px-3 select-none font-mono text-base md:text-lg leading-relaxed min-w-[3rem]">
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i + 1} className="h-[1.75em]">
            {i + 1}
          </div>
        ))}
      </div>

      {/* Editor area */}
      <div className="flex-1 relative">
        {/* Syntax highlighted overlay */}
        <pre
          ref={highlightRef}
          className="absolute inset-0 p-4 font-mono text-base md:text-lg leading-relaxed text-white whitespace-pre-wrap break-words overflow-hidden pointer-events-none"
          aria-hidden="true"
          dangerouslySetInnerHTML={{
            __html:
              highlightCode(value, language) ||
              `<span class="text-slate-500">${placeholder || ""}</span>`,
          }}
        />

        {/* Actual textarea (transparent text) */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="absolute inset-0 w-full h-full p-4 font-mono text-base md:text-lg leading-relaxed bg-transparent text-transparent caret-white resize-none focus:outline-none placeholder:text-slate-500"
          style={{ caretColor: "white" }}
        />
      </div>
    </div>
  );
}

export default CodeEditor;
