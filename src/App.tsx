import { useState, useEffect } from "react";
import { FileUpload } from "./components/FileUpload";
import { Quiz } from "./components/Quiz";
import { Results } from "./components/Results";
import { generateQuestions } from "./generator";
import { parseQuestionsList } from "./parser";
import type { Question } from "./types";
import "./App.css";

function getSeason(): string {
  const month = new Date().getMonth() + 1;
  if (month === 12 || month === 1 || month === 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

type SourceMode = "methodology" | "questions";

export default function App() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [methodologyText, setMethodologyText] = useState("");
  const [count, setCount] = useState(10);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [score, setScore] = useState(0);
  const [season, setSeason] = useState<string>("");
  const [sourceMode, setSourceMode] = useState<SourceMode>("methodology");
  const [hearts, setHearts] = useState<{ x: number; y: number; id: number }[]>([]);
  const [telegramSource, setTelegramSource] = useState<{ ref: string | null; startParam: string | null; userId: number | null }>({
    ref: null,
    startParam: null,
    userId: null,
  });

  useEffect(() => {
    setSeason(getSeason());
  }, []);

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (!tg) return;

    let startParam: string | null = null;
    let ref: string | null = null;

    if (tg.initData) {
      try {
        const params = new URLSearchParams(tg.initData);
        startParam = params.get("start_param") || null;
        ref = params.get("ref") || null;
      } catch {}
    }

    // Also check URL query params as fallback
    const urlParams = new URLSearchParams(window.location.search);
    if (!startParam) startParam = urlParams.get("start_param") || null;
    if (!ref) ref = urlParams.get("ref") || null;

    let userId: number | null = null;
    try {
      const initUser = tg.initDataUnsafe?.user;
      if (initUser?.id) userId = Number(initUser.id);
    } catch {}

    setTelegramSource({ ref, startParam, userId });

    // Expand WebApp to full height
    tg.expand?.();
    tg.ready?.();
  }, []);

  const stage = questions.length === 0 ? "upload" : currentIndex < questions.length ? "quiz" : "results";

  const handleStart = (text: string, qs: Question[], mode: SourceMode, c: number) => {
    setMethodologyText(text);
    setSourceMode(mode);
    setCount(c);
    setQuestions(qs);
    setCurrentIndex(0);
    setAnswers(qs.map(() => null));
    setScore(0);
  };

  const handleSelect = (idx: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = idx;
      return next;
    });
  };

  const handleNext = () => {
    const ans = answers[currentIndex];
    const q = questions[currentIndex];

    const isCorrect = ans === q.correctIndex;
    const newScore = score + (isCorrect ? 1 : 0);

    if (currentIndex === questions.length - 1) {
      setScore(newScore);
      setCurrentIndex(currentIndex + 1);
      return;
    }

    setScore(newScore);
    setCurrentIndex((prev) => prev + 1);
  };

  const handleNewFile = () => {
    setMethodologyText("");
    setSourceMode("methodology");
    setCount(10);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers([]);
    setScore(0);
  };

  const handleHeaderClick = () => {
    const newHearts: { x: number; y: number; id: number }[] = [];
    const baseId = Date.now() * 1000;
    for (let i = 0; i < 5; i++) {
      newHearts.push({ x: Math.random() * 100, y: 0, id: baseId + i });
    }
    setHearts((prev) => [...prev, ...newHearts]);

    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 2500);
  };

  const handleRetakeSame = (newCount: number) => {
    setCount(newCount);
    let newQuestions: Question[];
    if (sourceMode === "methodology") {
      newQuestions = generateQuestions(methodologyText, newCount);
    } else {
      newQuestions = parseQuestionsList(methodologyText, newCount);
    }
    setQuestions(newQuestions);
    setCurrentIndex(0);
    setAnswers(newQuestions.map(() => null));
    setScore(0);
  };

  const seasonIcons: Record<string, string> = {
    winter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 3v18M3 12h18M5 5l14 14M19 5l-14 14"></path></svg>`,
    spring: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12v7M12 5v14M12 5a7 7 0 1 0-7 7m7 0a7 7 0 1 0 7-7"></path><path d="M12 12c0-1.1-.9-2-2-2s-2 .9-2 2 .9 2 2 2 2-.9 2-2"></path></svg>`,
    summer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>`,
    autumn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L3 7l9 5 9-5-9-5z"></path><path d="M12 12L3 17l9 5 9-5-9-5z"></path><path d="M12 22L3 17l9-5 9 5-9 5z"></path></svg>`,
  };

  return (
    <div className={`app season-${season}`}>
      <div className="season-bg">
        {season === "winter" && (
          <>
            {[...Array(30)].map((_, i) => (
              <div key={i} className="snowflake" style={{ left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 5}s`, animationDuration: `${3 + Math.random() * 4}s` }}></div>
            ))}
          </>
        )}
        {season === "summer" && (
          <div className="sun-rays">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="sun-ray" style={{ transform: `rotate(${i * 30}deg)` }}></div>
            ))}
          </div>
        )}
      </div>
      <header>
        <h1 style={{ display: "inline-flex", alignItems: "center", gap: "8px", position: "relative" }}>
{hearts.map((h) => (
  <div key={h.id} className="floating-heart" style={{ left: `${h.x}%`, bottom: "0px", position: "fixed", pointerEvents: "none" }}>
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
    </svg>
  </div>
))}
          <svg onClick={handleHeaderClick} className="question-decor" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: seasonIcons[season] }}></svg>
          Тестогенератор
          {telegramSource.userId && (
            <span style={{ fontSize: "0.75rem", color: "#ec4899", marginLeft: "6px", background: "rgba(236, 72, 153, 0.15)", padding: "2px 8px", borderRadius: "12px", border: "1px solid rgba(236, 72, 153, 0.3)" }}>
              📱 Telegram
            </span>
          )}
        </h1>
      </header>
      <main>
        {stage === "upload" && (
          <FileUpload onStart={handleStart} />
        )}
        {stage === "quiz" && (
          <Quiz
            questions={questions}
            currentIndex={currentIndex}
            selectedAnswer={answers[currentIndex]}
            onSelect={handleSelect}
            onNext={handleNext}
            isLast={currentIndex === questions.length - 1}
          />
        )}
        {stage === "results" && (
          <Results
            score={score}
            questions={questions}
            answers={answers}
            currentCount={count}
            onNewFile={handleNewFile}
            onRetakeSame={handleRetakeSame}
            isTelegram={!!telegramSource.userId}
          />
        )}
      </main>
    </div>
  );
}
