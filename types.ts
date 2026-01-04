
export interface Question {
  id: string;
  category: string;
  text: string;
  codeSnippet?: string;
  options: string[];
  correctAnswer: number; // Index in options array
  explanation?: string;
}

export interface QuizState {
  currentQuestionIndex: number;
  score: number;
  answers: (number | null)[];
  isFinished: boolean;
  selectedCategory: string | null;
}

export enum AppScreen {
  LANDING = 'LANDING',
  CATEGORY_SELECT = 'CATEGORY_SELECT',
  QUIZ = 'QUIZ',
  RESULTS = 'RESULTS',
  IMPORT = 'IMPORT'
}
