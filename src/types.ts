export interface Question {
  id: number;
  text: string;
  options: string[];
  correctIndex: number;
}

export interface AppState {
  stage: "upload" | "quiz" | "results";
  methodologyText: string;
  questions: Question[];
  currentQuestionIndex: number;
  answers: (number | null)[];
  score: number;
}
