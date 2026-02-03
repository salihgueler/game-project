import type { MultipleChoiceQuestion } from "./types";

export const mockQuestions: MultipleChoiceQuestion[] = [
  // Easy Questions
  {
    id: "q1",
    type: "multiple-choice-single",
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
    id: "q2",
    type: "multiple-choice-single",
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
      "The push() method adds one or more elements to the end of an array and returns the new length.",
  },
  {
    id: "q3",
    type: "multiple-choice-single",
    difficulty: "easy",
    question: "What will be the output of: typeof null",
    options: [
      { id: "a", text: '"null"' },
      { id: "b", text: '"undefined"' },
      { id: "c", text: '"object"' },
      { id: "d", text: '"boolean"' },
    ],
    correctOptionId: "c",
    hint: "This is a well-known JavaScript quirk.",
    explanation:
      "Due to a historical bug in JavaScript, typeof null returns 'object' instead of 'null'.",
  },
  {
    id: "q4",
    type: "multiple-choice-single",
    difficulty: "easy",
    question: "Which symbol is used for single-line comments in JavaScript?",
    options: [
      { id: "a", text: "/* */" },
      { id: "b", text: "#" },
      { id: "c", text: "//" },
      { id: "d", text: "--" },
    ],
    correctOptionId: "c",
    hint: "It uses two forward slashes.",
    explanation:
      "Single-line comments in JavaScript start with // and continue to the end of the line.",
  },

  // Medium Questions
  {
    id: "q5",
    type: "multiple-choice-single",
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
    id: "q6",
    type: "multiple-choice-single",
    difficulty: "medium",
    question:
      "Which of the following correctly creates a Promise that resolves after 1 second?",
    options: [
      { id: "a", text: "new Promise(resolve => setTimeout(resolve, 1000))" },
      { id: "b", text: "Promise.timeout(1000)" },
      { id: "c", text: "new Promise(setTimeout(1000))" },
      { id: "d", text: "Promise.delay(1000)" },
    ],
    correctOptionId: "a",
    hint: "You need to pass a function to the Promise constructor.",
    explanation:
      "The Promise constructor takes an executor function with resolve/reject parameters. setTimeout calls resolve after 1000ms.",
  },
  {
    id: "q7",
    type: "multiple-choice-single",
    difficulty: "medium",
    question: "What does the spread operator (...) do in this context?",
    codeSnippet: `const arr1 = [1, 2];
const arr2 = [...arr1, 3, 4];`,
    options: [
      { id: "a", text: "Creates a reference to arr1" },
      { id: "b", text: "Copies arr1 elements into arr2" },
      { id: "c", text: "Throws an error" },
      { id: "d", text: "Creates a nested array" },
    ],
    correctOptionId: "b",
    hint: "The spread operator expands an iterable into individual elements.",
    explanation:
      "The spread operator copies all elements from arr1 into arr2, resulting in [1, 2, 3, 4].",
  },
  {
    id: "q8",
    type: "multiple-choice-single",
    difficulty: "medium",
    question: "What is the purpose of the 'useEffect' hook in React?",
    options: [
      { id: "a", text: "To manage component state" },
      { id: "b", text: "To perform side effects in function components" },
      { id: "c", text: "To create new components" },
      { id: "d", text: "To style components" },
    ],
    correctOptionId: "b",
    hint: "Think about what 'effect' means in the context of React.",
    explanation:
      "useEffect is used for side effects like data fetching, subscriptions, or DOM manipulation in function components.",
  },

  // Hard Questions
  {
    id: "q9",
    type: "multiple-choice-single",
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
      "The destructuring renames 'a' to 'x' and 'b' to 'y'. Variables 'a' and 'b' are never declared, causing a ReferenceError.",
  },
  {
    id: "q10",
    type: "multiple-choice-single",
    difficulty: "hard",
    question:
      "What is the time complexity of Array.prototype.includes() in JavaScript?",
    options: [
      { id: "a", text: "O(1)" },
      { id: "b", text: "O(log n)" },
      { id: "c", text: "O(n)" },
      { id: "d", text: "O(n²)" },
    ],
    correctOptionId: "c",
    hint: "Think about how the method searches through the array.",
    explanation:
      "Array.includes() performs a linear search, checking each element until it finds a match or reaches the end, resulting in O(n) complexity.",
  },
  {
    id: "q11",
    type: "multiple-choice-single",
    difficulty: "hard",
    question: "What will be logged to the console?",
    codeSnippet: `async function foo() {
  return 1;
}
console.log(foo());`,
    options: [
      { id: "a", text: "1" },
      { id: "b", text: "Promise { 1 }" },
      { id: "c", text: "Promise { <pending> }" },
      { id: "d", text: "undefined" },
    ],
    correctOptionId: "c",
    hint: "Async functions always return a Promise.",
    explanation:
      "Async functions return a Promise. When logged synchronously, the Promise is still pending. It resolves to 1 asynchronously.",
  },
  {
    id: "q12",
    type: "multiple-choice-single",
    difficulty: "hard",
    question: "Which statement about JavaScript closures is TRUE?",
    options: [
      {
        id: "a",
        text: "Closures can only access variables from the immediate parent scope",
      },
      {
        id: "b",
        text: "Closures retain access to variables from their lexical scope even after the outer function returns",
      },
      { id: "c", text: "Closures are only created when using arrow functions" },
      { id: "d", text: "Closures cannot access global variables" },
    ],
    correctOptionId: "b",
    hint: "Think about how inner functions remember their surrounding scope.",
    explanation:
      "A closure is formed when a function retains access to its lexical scope, even when executed outside that scope.",
  },
];

// Get a random question by difficulty
export function getRandomQuestion(
  difficulty: "easy" | "medium" | "hard",
): MultipleChoiceQuestion {
  const filteredQuestions = mockQuestions.filter(
    (q) => q.difficulty === difficulty,
  );
  const randomIndex = Math.floor(Math.random() * filteredQuestions.length);
  return filteredQuestions[randomIndex];
}

// Get questions by difficulty
export function getQuestionsByDifficulty(
  difficulty: "easy" | "medium" | "hard",
): MultipleChoiceQuestion[] {
  return mockQuestions.filter((q) => q.difficulty === difficulty);
}
