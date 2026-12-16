import { useState } from "react";
import type { Question } from "../types";

interface ResultsProps {
  score: number;
  questions: Question[];
  answers: (number | null)[];
  currentCount: number;
  onNewFile: () => void;
  onRetakeSame: (count: number) => void;
  isTelegram?: boolean;
}

export function Results({ score, questions, answers, currentCount, onNewFile, onRetakeSame, isTelegram }: ResultsProps) {
  const percent = Math.round((score / questions.length) * 100);
  const [count, setCount] = useState<number>(currentCount);
  const [countInput, setCountInput] = useState<string>(String(currentCount));

  const handleCountChange = (v: number) => {
    if (!isNaN(v) && v >= 1 && v <= 100) {
      setCount(v);
      setCountInput(String(v));
    }
  };

  return (
    <div className="card">
      <h2>
        <svg className="question-decor" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
        </svg>
        Тест завершён
      </h2>
      <div style={{ fontSize: "3rem", fontWeight: "bold", margin: "16px 0" }}>
        {score} из {questions.length}
      </div>
      <div style={{ fontSize: "1.25rem", marginBottom: "24px" }}>Результат: {percent}%</div>

      {isTelegram && percent < 100 && (
        <div style={{ marginBottom: "24px", padding: "16px", background: "#fef2f2", borderRadius: "12px", border: "2px solid #fecaca", boxShadow: "0 4px 12px rgba(254, 202, 202, 0.4)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "12px" }}>
            <span style={{ fontSize: "2rem" }}>⚠️</span>
            <div>
              <div style={{ fontWeight: "800", color: "#b91c1c", fontSize: "1.1rem" }}>Результаты отправлены преподавателю</div>
              <div style={{ color: "#7f1d1d", fontSize: "0.9rem" }}>{score} из {questions.length} ({percent}%) — ниже проходного</div>
            </div>
          </div>
          <div style={{ color: "#991b1b", fontSize: "0.85rem", lineHeight: "1.5" }}>
            Поскольку вы проходите тест через Telegram, ваш результат (<b>{percent}%</b>) автоматически направлен на электронную почту вашего преподавателя. Неявка или низкий балл будут учтены при выставлении итоговой оценки.
          </div>
        </div>
      )}

      {percent === 100 && (
        <div className="fireworks" style={{ pointerEvents: "none" }}>
          {["#ff0055", "#00ff9f", "#ffd700", "#00f2ff", "#ff00ff", "#ffffff"].map((color, i) => (
            <div key={i} className="firework" style={{ left: `${15 + i * 15}%`, color: color }}></div>
          ))}
          {["#ff0055", "#00ff9f", "#ffd700", "#00f2ff", "#ff00ff", "#ffffff"].map((color, i) => (
            <div key={i} className="firework" style={{ left: `${15 + i * 15}%`, color: color }}></div>
          ))}
          {[...Array(40)].map((_, i) => {
            const angle = (i / 40) * 360;
            const dx = Math.round(Math.cos((angle * Math.PI) / 180) * 180);
            const dy = Math.round(Math.sin((angle * Math.PI) / 180) * 180);
            const delay = (i % 5) * 0.05;
            const color = ["#ff0055", "#00ff9f", "#ffd700", "#00f2ff", "#ff00ff", "#ffffff"][i % 6];
            const style = {
              left: "50%",
              bottom: "20px",
              "--dx": `${dx}px`,
              "--dy": `${dy}px`,
              background: color,
              boxShadow: `0 0 15px ${color}, 0 0 30px ${color}`,
              animationDelay: `${delay}s`,
            };
            return (
              <div
                key={i}
                className="particle"
                style={style as React.CSSProperties}
              ></div>
            );
          })}
          <div className="celebration">
            🎉 100%! Превосходный результат!
          </div>
        </div>
      )}

      <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#7e3d9b", display: "flex", alignItems: "center", gap: "6px" }}>
        <svg className="question-decor" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        Разбор ответов
      </h3>
      {questions.map((q, i) => {
        const userAns = answers[i];
        const isCorrect = userAns === q.correctIndex;
        return (
          <div key={q.id} style={{ marginBottom: "16px", padding: "12px", borderRadius: "10px", border: `1px solid ${isCorrect ? "#d1fae5" : "#fecaca" }`, background: isCorrect ? "#f0fdf4" : "#fef2f2" }}>
            <div style={{ fontWeight: "600", marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: isCorrect ? "#15803d" : "#b91c1c" }}>
                {isCorrect ? (
                  <>
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </>
                ) : (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </>
                )}
              </svg>
              Вопрос {i + 1}: {q.text}
            </div>
            <div style={{ marginLeft: "12px", fontSize: "0.9rem" }}>
              Ваш ответ:{" "}
              <span style={{ color: isCorrect ? "#15803d" : "#b91c1c", fontWeight: "600" }}>
                {userAns === null ? "не ответили" : q.options[userAns]}
              </span>
              {isCorrect ? "" : (
                <>
                  <br />
                  Правильный ответ: <span style={{ color: "#15803d", fontWeight: "600" }}>{q.options[q.correctIndex]}</span>
                </>
              )}
            </div>
          </div>
        );
      })}

      <div style={{ marginBottom: "20px", padding: "16px", background: "#f5f3ff", borderRadius: "12px", border: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
          <label style={{ fontSize: "0.9rem", color: "#7e3d9b" }}>Количество вопросов:</label>
          <span style={{ fontWeight: "600", color: "#4c1d6e", minWidth: "24px" }}>{count}</span>
          <input
            type="range"
            min="1"
            max="100"
            value={count}
            onChange={(e) => handleCountChange(parseInt(e.target.value, 10))}
            style={{ flex: 1, maxWidth: "200px" }}
          />
          <input
            type="text"
            value={countInput}
            onChange={(e) => {
              setCountInput(e.target.value);
              const v = parseInt(e.target.value, 10);
              if (!isNaN(v) && v >= 1 && v <= 100) setCount(v);
            }}
            style={{ width: "60px", padding: "6px", border: "1px solid var(--border)", borderRadius: "6px", background: "#fff", color: "#4c1d6e" }}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "24px" }}>
        <button style={{ width: "auto" }} onClick={() => onRetakeSame(count)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}>
            <path d="M1 4v6a1 1 0 0 0 1 1h12"></path>
            <path d="M19 20v-6a1 1 0 0 0-1-1H6"></path>
            <polyline points="1 12 6 7 12 12"></polyline>
            <polyline points="19 12 18 13 18 7"></polyline>
          </svg>
          Пройти ещё раз этим файлом
        </button>
        <button style={{ width: "auto", background: "#c4b5fd" }} onClick={onNewFile}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Загрузить новый файл
        </button>
      </div>
    </div>
  );
}
