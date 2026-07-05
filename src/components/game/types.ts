// Question Types
export type QuestionType = "multiple-choice" | "coding" | "general-knowledge";

export interface QuestionOption {
  id: string;
  text: string;
}

export interface BaseQuestion {
  id: string;
  backendId?: number; // ID from the backend API, absent for local mock questions
  difficulty: "easy" | "medium" | "hard";
  question: string;
  hint: string;
  explanation: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: "multiple-choice";
  codeSnippet?: string;
  options: QuestionOption[];
  correctOptionId: string;
}

export type CodeLanguage = "java" | "typescript" | "python";

export interface CodingVariant {
  language: CodeLanguage;
  starterCode: string;
  expectedOutput: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
}

export interface CodingQuestion extends BaseQuestion {
  type: "coding";
  // Currently selected/primary language and its content (kept for convenience).
  language: CodeLanguage;
  starterCode: string;
  expectedOutput: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
  // All languages this question can be solved in, and their per-language content.
  availableLanguages: CodeLanguage[];
  variants: CodingVariant[];
}

export interface GeneralKnowledgeQuestion extends BaseQuestion {
  type: "general-knowledge";
  acceptableAnswers: string[]; // Multiple acceptable answers (case-insensitive)
  placeholder?: string;
}

export type Question =
  | MultipleChoiceQuestion
  | CodingQuestion
  | GeneralKnowledgeQuestion;

// Answer result
export interface AnswerResult {
  isCorrect: boolean;
  explanation: string;
}

// Convert backend difficulty to frontend difficulty
export function mapDifficulty(
  backendDifficulty: string,
): "easy" | "medium" | "hard" {
  switch (backendDifficulty) {
    case "Easy":
      return "easy";
    case "Moderate":
      return "medium";
    case "Hard":
      return "hard";
    default:
      return "medium";
  }
}

// Convert frontend difficulty to backend difficulty
export function mapDifficultyToBackend(frontendDifficulty: string): string {
  switch (frontendDifficulty) {
    case "easy":
      return "Easy";
    case "medium":
      return "Moderate";
    case "hard":
      return "Hard";
    default:
      return "Moderate";
  }
}
