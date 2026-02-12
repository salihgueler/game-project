import { useState, useRef, useEffect } from "react";
import type { KeyboardEvent, ChangeEvent } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: "javascript" | "typescript" | "python";
  placeholder?: string;
}

// Tokenizer-based syntax highlighting to avoid regex corruption
function highlightCode(code: string, language: string): string {
  if (!code) return "";

  // Tokenize approach: extract tokens first, then highlight
  // This prevents regex replacements from corrupting each other
  interface Token {
    type: "comment" | "string" | "keyword" | "number" | "function" | "plain";
    value: string;
  }

  const tokens: Token[] = [];
  let remaining = code;

  const jsKeywords = new Set([
    "const",
    "let",
    "var",
    "function",
    "return",
    "if",
    "else",
    "for",
    "while",
    "do",
    "switch",
    "case",
    "break",
    "continue",
    "new",
    "this",
    "class",
    "extends",
    "import",
    "export",
    "from",
    "default",
    "async",
    "await",
    "try",
    "catch",
    "finally",
    "throw",
    "typeof",
    "instanceof",
    "in",
    "of",
    "true",
    "false",
    "null",
    "undefined",
  ]);

  const pyKeywords = new Set([
    "def",
    "return",
    "if",
    "elif",
    "else",
    "for",
    "while",
    "in",
    "not",
    "and",
    "or",
    "True",
    "False",
    "None",
    "class",
    "import",
    "from",
    "as",
    "try",
    "except",
    "finally",
    "raise",
    "with",
    "lambda",
    "pass",
    "break",
    "continue",
    "global",
    "nonlocal",
  ]);

  const keywords = language === "python" ? pyKeywords : jsKeywords;

  const isJS = language === "javascript" || language === "typescript";
  const isPy = language === "python";

  // Build a combined regex that matches tokens in priority order
  let pattern: RegExp;
  if (isJS) {
    pattern = new RegExp(
      [
        "(//.*$)", // single-line comment
        "(/\\*[\\s\\S]*?\\*/)", // multi-line comment
        "(`(?:[^`\\\\]|\\\\.)*`)", // template literal
        '("(?:[^"\\\\]|\\\\.)*")', // double-quoted string
        "('(?:[^'\\\\]|\\\\.)*')", // single-quoted string
        "(\\b\\d+\\.?\\d*\\b)", // number
        "(\\b[a-zA-Z_]\\w*(?=\\s*\\())", // function call
        "(\\b[a-zA-Z_]\\w*\\b)", // identifier/keyword
      ].join("|"),
      "gm",
    );
  } else if (isPy) {
    pattern = new RegExp(
      [
        "(#.*$)", // comment
        '("(?:[^"\\\\]|\\\\.)*")', // double-quoted string
        "('(?:[^'\\\\]|\\\\.)*')", // single-quoted string
        "(\\b\\d+\\.?\\d*\\b)", // number
        "(\\b[a-zA-Z_]\\w*(?=\\s*\\())", // function call
        "(\\b[a-zA-Z_]\\w*\\b)", // identifier/keyword
      ].join("|"),
      "gm",
    );
  } else {
    // Fallback: no highlighting
    return code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(remaining)) !== null) {
    // Add any plain text before this match
    if (match.index > lastIndex) {
      tokens.push({
        type: "plain",
        value: remaining.substring(lastIndex, match.index),
      });
    }

    const matched = match[0];

    if (isJS) {
      // JS groups: (1)line comment, (2)block comment, (3)template, (4)dbl string, (5)sgl string, (6)number, (7)func, (8)ident
      if (match[1] || match[2]) {
        tokens.push({ type: "comment", value: matched });
      } else if (match[3] || match[4] || match[5]) {
        tokens.push({ type: "string", value: matched });
      } else if (match[6]) {
        tokens.push({ type: "number", value: matched });
      } else if (match[7]) {
        tokens.push({ type: "function", value: matched });
      } else if (match[8]) {
        tokens.push({
          type: keywords.has(matched) ? "keyword" : "plain",
          value: matched,
        });
      }
    } else {
      // Python groups: (1)comment, (2)dbl string, (3)sgl string, (4)number, (5)func, (6)ident
      if (match[1]) {
        tokens.push({ type: "comment", value: matched });
      } else if (match[2] || match[3]) {
        tokens.push({ type: "string", value: matched });
      } else if (match[4]) {
        tokens.push({ type: "number", value: matched });
      } else if (match[5]) {
        tokens.push({ type: "function", value: matched });
      } else if (match[6]) {
        tokens.push({
          type: keywords.has(matched) ? "keyword" : "plain",
          value: matched,
        });
      }
    }

    lastIndex = match.index + matched.length;
  }

  // Add remaining plain text
  if (lastIndex < remaining.length) {
    tokens.push({ type: "plain", value: remaining.substring(lastIndex) });
  }

  // Render tokens to HTML
  const escapeHtml = (s: string): string =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  return tokens
    .map((token) => {
      const escaped = escapeHtml(token.value);
      switch (token.type) {
        case "comment":
          return `<span class="text-slate-500 italic">${escaped}</span>`;
        case "string":
          return `<span class="text-green-400">${escaped}</span>`;
        case "keyword":
          return `<span class="text-purple-400">${escaped}</span>`;
        case "number":
          return `<span class="text-amber-400">${escaped}</span>`;
        case "function":
          return `<span class="text-cyan-400">${escaped}</span>`;
        default:
          return escaped;
      }
    })
    .join("");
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
