export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Chapter {
  id: number;
  title: string;
  description: string;
  questions: Question[];
  isLocked: boolean;
}
