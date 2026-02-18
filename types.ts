
export enum AppTab {
  TUTOR = 'Tutor AI',
  SUMMARY = 'Summary',
  CHEATSHEET = 'Cheat Sheet',
  CARDS = 'Cards',
  AUDIO = 'Audio',
  TEST = 'Test'
}

export enum ExamType {
  WRITTEN = 'Written Exam',
  DISCUSSION = 'Technical Discussion',
  REPORT = 'Research Report',
  CASE_STUDY = 'Case Study'
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Lecture {
  id: string;
  fileName: string;
  pages: string[];
  summaryMarkdown: string;
  cheatSheetMarkdown: string;
  flashcards: Flashcard[];
  questionnaire: QuizQuestion[];
  extractedText: string;
  timestamp: number;
}

export interface Course {
  id: string;
  name: string;
  examType: ExamType;
  lectures: Lecture[];
  masterSummary: string;
  masterCheatSheet: string;
  masterFlashcards: Flashcard[];
  masterQuestionnaire: QuizQuestion[];
  masterExtractedText: string;
  audioBase64?: string;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
}
