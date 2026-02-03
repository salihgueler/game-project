// Question Types
export type QuestionType = "multiple-choice-single";

export interface QuestionOption {
  id: string;
  text: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  type: QuestionType;
  difficulty: "easy" | "medium" | "hard";
  question: string;
  codeSnippet?: string;
  options: QuestionOption[];
  correctOptionId: string;
  hint: string;
  explanation: string;
}

export type Question = MultipleChoiceQuestion;

// Answer result
export interface AnswerResult {
  isCorrect: boolean;
  selectedOptionId: string;
  correctOptionId: string;
  explanation: string;
}
