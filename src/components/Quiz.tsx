import type { Question } from "../types";

interface QuizProps {
  questions: Question[];
  currentIndex: number;
  selectedAnswer: number | null;
  onSelect: (index: number) => void;
  onNext: () => void;
  isLast: boolean;
}

export function Quiz({ questions, currentIndex, selectedAnswer, onSelect, onNext, isLast }: QuizProps) {
  const q = questions[currentIndex];
  const progress = ((currentIndex) / questions.length) * 100;

  return (
    <div className="card">
      <div className="progress">
        <svg className="question-decor" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
        Вопрос {currentIndex + 1} из {questions.length}
      </div>
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
      </div>
      <p style={{ fontSize: "1.1rem", marginBottom: "16px", lineHeight: "1.5" }}>{q.text}</p>
      {q.options.map((opt, i) => (
        <button
          key={i}
          onClick={() => onSelect(i)}
          className={`option ${selectedAnswer === i ? "selected" : ""}`}
        >
          {opt}
        </button>
      ))}
      <div style={{ marginTop: "20px" }}>
        <button onClick={onNext} disabled={selectedAnswer === null} style={{ width: "auto" }}>
          {isLast ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}>
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
              Завершить
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}>
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
              Далее
            </>
          )}
        </button>
      </div>
    </div>
  );
}
