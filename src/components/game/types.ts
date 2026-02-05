// Question Types
export type QuestionType = "multiple-choice" | "coding" | "general-knowledge";

export interface QuestionOption {
  id: string;
  text: string;
}

export interface BaseQuestion {
  id: string;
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

export interface CodingQuestion extends BaseQuestion {
  type: "coding";
  language: "javascript" | "typescript" | "python";
  starterCode: string;
  expectedOutput: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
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
