import type {
  MultipleChoiceQuestion,
  CodingQuestion,
  GeneralKnowledgeQuestion,
  Question,
} from "./types";

export const multipleChoiceQuestions: MultipleChoiceQuestion[] = [
  {
    id: "mc1",
    type: "multiple-choice",
    difficulty: "easy",
    question:
      "What is the correct way to declare a variable in JavaScript that cannot be reassigned?",
    options: [
      { id: "a", text: "var x = 5" },
      { id: "b", text: "let x = 5" },
      { id: "c", text: "const x = 5" },
      { id: "d", text: "variable x = 5" },
    ],
    correctOptionId: "c",
    hint: "Think about which keyword prevents reassignment.",
    explanation:
      "The 'const' keyword declares a constant variable that cannot be reassigned after initialization.",
  },
  {
    id: "mc2",
    type: "multiple-choice",
    difficulty: "easy",
    question:
      "Which method is used to add an element to the end of an array in JavaScript?",
    options: [
      { id: "a", text: "array.add()" },
      { id: "b", text: "array.push()" },
      { id: "c", text: "array.append()" },
      { id: "d", text: "array.insert()" },
    ],
    correctOptionId: "b",
    hint: "This method 'pushes' the element onto the array.",
    explanation:
      "The push() method adds one or more elements to the end of an array.",
  },
  {
    id: "mc3",
    type: "multiple-choice",
    difficulty: "medium",
    question: "What is the output of the following code?",
    codeSnippet: `console.log([1, 2, 3].map(x => x * 2).filter(x => x > 2));`,
    options: [
      { id: "a", text: "[2, 4, 6]" },
      { id: "b", text: "[4, 6]" },
      { id: "c", text: "[1, 2, 3]" },
      { id: "d", text: "[2, 3]" },
    ],
    correctOptionId: "b",
    hint: "First map doubles each element, then filter keeps only values greater than 2.",
    explanation:
      "map() doubles: [2, 4, 6], then filter() keeps values > 2: [4, 6].",
  },
  {
    id: "mc4",
    type: "multiple-choice",
    difficulty: "hard",
    question: "What is the output of the following code?",
    codeSnippet: `const obj = { a: 1, b: 2 };
const { a: x, b: y } = obj;
console.log(a, b);`,
    options: [
      { id: "a", text: "1 2" },
      { id: "b", text: "undefined undefined" },
      { id: "c", text: "ReferenceError" },
      { id: "d", text: "{ a: 1, b: 2 }" },
    ],
    correctOptionId: "c",
    hint: "Pay attention to the destructuring syntax with renaming.",
    explanation:
      "The destructuring renames 'a' to 'x' and 'b' to 'y'. Variables 'a' and 'b' are never declared.",
  },
];

const codingQuestionsBase: Omit<
  CodingQuestion,
  "availableLanguages" | "variants"
>[] = [
  {
    id: "code1",
    type: "coding",
    difficulty: "easy",
    question: "Write a function that returns the sum of two numbers.",
    language: "java",
    starterCode: `function sum(a, b) {
  // Your code here
}`,
    expectedOutput: "The function should return the sum of a and b",
    testCases: [
      { input: "sum(2, 3)", expectedOutput: "5" },
      { input: "sum(-1, 1)", expectedOutput: "0" },
      { input: "sum(0, 0)", expectedOutput: "0" },
    ],
    hint: "Use the + operator to add the two parameters.",
    explanation: "Simply return a + b to get the sum of two numbers.",
  },
  {
    id: "code2",
    type: "coding",
    difficulty: "easy",
    question: "Write a function that returns the larger of two numbers.",
    language: "java",
    starterCode: `function max(a, b) {
  // Your code here
}`,
    expectedOutput: "The function should return the larger number",
    testCases: [
      { input: "max(5, 3)", expectedOutput: "5" },
      { input: "max(1, 10)", expectedOutput: "10" },
      { input: "max(7, 7)", expectedOutput: "7" },
    ],
    hint: "You can use Math.max() or a conditional statement.",
    explanation: "Use Math.max(a, b) or return a > b ? a : b.",
  },
  {
    id: "code3",
    type: "coding",
    difficulty: "medium",
    question: "Write a function that reverses a string.",
    language: "java",
    starterCode: `function reverseString(str) {
  // Your code here
}`,
    expectedOutput: "The function should return the reversed string",
    testCases: [
      { input: 'reverseString("hello")', expectedOutput: '"olleh"' },
      { input: 'reverseString("world")', expectedOutput: '"dlrow"' },
      { input: 'reverseString("")', expectedOutput: '""' },
    ],
    hint: "Try splitting the string into an array, reversing it, and joining back.",
    explanation: "Use str.split('').reverse().join('') to reverse a string.",
  },
  {
    id: "code4",
    type: "coding",
    difficulty: "medium",
    question: "Write a function that checks if a number is prime.",
    language: "java",
    starterCode: `function isPrime(n) {
  // Your code here
}`,
    expectedOutput: "Return true if n is prime, false otherwise",
    testCases: [
      { input: "isPrime(7)", expectedOutput: "true" },
      { input: "isPrime(4)", expectedOutput: "false" },
      { input: "isPrime(2)", expectedOutput: "true" },
    ],
    hint: "A prime number is only divisible by 1 and itself.",
    explanation: "Check if n is divisible by any number from 2 to sqrt(n).",
  },
  {
    id: "code5",
    type: "coding",
    difficulty: "hard",
    question: "Write a function that finds the nth Fibonacci number.",
    language: "java",
    starterCode: `function fibonacci(n) {
  // Your code here
}`,
    expectedOutput: "Return the nth Fibonacci number (0-indexed)",
    testCases: [
      { input: "fibonacci(0)", expectedOutput: "0" },
      { input: "fibonacci(1)", expectedOutput: "1" },
      { input: "fibonacci(10)", expectedOutput: "55" },
    ],
    hint: "Each Fibonacci number is the sum of the two preceding ones.",
    explanation: "Use iteration or recursion: F(n) = F(n-1) + F(n-2).",
  },
];

// Mock coding questions are single-language; derive the variant fields so they
// satisfy the CodingQuestion contract used by the editor.
export const codingQuestions: CodingQuestion[] = codingQuestionsBase.map(
  (q) => ({
    ...q,
    availableLanguages: [q.language],
    variants: [
      {
        language: q.language,
        starterCode: q.starterCode,
        expectedOutput: q.expectedOutput,
        testCases: q.testCases,
      },
    ],
  }),
);

export const generalKnowledgeQuestions: GeneralKnowledgeQuestion[] = [
  {
    id: "gk1",
    type: "general-knowledge",
    difficulty: "easy",
    question: "What does HTML stand for?",
    acceptableAnswers: [
      "hypertext markup language",
      "hyper text markup language",
    ],
    placeholder: "Type your answer here...",
    hint: "It's a markup language used for creating web pages.",
    explanation: "HTML stands for HyperText Markup Language.",
  },
  {
    id: "gk2",
    type: "general-knowledge",
    difficulty: "easy",
    question: "What does CSS stand for?",
    acceptableAnswers: ["cascading style sheets", "cascading style sheet"],
    placeholder: "Type your answer here...",
    hint: "It's used for styling web pages.",
    explanation: "CSS stands for Cascading Style Sheets.",
  },
  {
    id: "gk3",
    type: "general-knowledge",
    difficulty: "medium",
    question: "What year was JavaScript created?",
    acceptableAnswers: ["1995"],
    placeholder: "Enter the year...",
    hint: "It was created by Brendan Eich at Netscape.",
    explanation: "JavaScript was created in 1995 by Brendan Eich.",
  },
  {
    id: "gk4",
    type: "general-knowledge",
    difficulty: "medium",
    question: "Who created the Linux operating system?",
    acceptableAnswers: ["linus torvalds", "linus", "torvalds"],
    placeholder: "Type the name...",
    hint: "His first name is also in the name 'Linux'.",
    explanation: "Linux was created by Linus Torvalds in 1991.",
  },
  {
    id: "gk5",
    type: "general-knowledge",
    difficulty: "hard",
    question: "What is the time complexity of binary search?",
    acceptableAnswers: ["o(log n)", "o(logn)", "log n", "logn", "logarithmic"],
    placeholder: "e.g., O(n), O(log n)...",
    hint: "The search space is halved with each comparison.",
    explanation: "Binary search has O(log n) time complexity.",
  },
];

export const allQuestions: Question[] = [
  ...multipleChoiceQuestions,
  ...codingQuestions,
  ...generalKnowledgeQuestions,
];

// Get a random question by difficulty
export function getRandomQuestion(
  difficulty: "easy" | "medium" | "hard",
): Question {
  const filtered = allQuestions.filter((q) => q.difficulty === difficulty);
  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
}

// Get a random question by type and difficulty
export function getRandomQuestionByType(
  type: "multiple-choice" | "coding" | "general-knowledge",
  difficulty: "easy" | "medium" | "hard",
): Question | null {
  const filtered = allQuestions.filter(
    (q) => q.type === type && q.difficulty === difficulty,
  );
  if (filtered.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
}
