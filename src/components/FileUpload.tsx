import { useState } from "react";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";
import { generateQuestions } from "../generator";
import { parseQuestionsList } from "../parser";
import type { Question } from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/tests/pdf.worker.min.mjs";

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const parts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item: any) => (item as any).str)
      .join(" ");
    parts.push(text);
  }
  return parts.join("\n");
}

type Mode = "methodology" | "questions";

interface FileUploadProps {
  onStart: (text: string, questions: Question[], mode: Mode, count: number) => void;
}

export function FileUpload({ onStart }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [count, setCount] = useState(10);
  const [countInput, setCountInput] = useState("10");
  const [mode, setMode] = useState<Mode>("methodology");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setError(null);
  };

  const isSupported = (f: File) => {
    const name = f.name.toLowerCase();
    return name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".docx") || name.endsWith(".pdf");
  };

  const handleRead = async () => {
    if (!file) return;
    if (!isSupported(file)) {
      setError("Поддерживаются только .txt, .md, .docx и .pdf файлы");
      return;
    }
    setReading(true);
    try {
      let text: string;
      const name = file.name.toLowerCase();
      if (name.endsWith(".docx")) {
        const buffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer: buffer });
        text = result.value;
      } else if (name.endsWith(".pdf")) {
        const buffer = await file.arrayBuffer();
        text = await extractPdfText(buffer);
      } else {
        text = await file.text();
      }

      let questions: Question[];
      if (mode === "questions") {
        questions = parseQuestionsList(text, count);
        if (questions.length === 0) {
          setError("Не удалось распарсить вопросы из файла. Проверьте формат.");
          setReading(false);
          return;
        }
      } else {
        questions = generateQuestions(text, count);
        if (questions.length === 0) {
          setError("Не удалось сгенерировать вопросы из этого файла");
          setReading(false);
          return;
        }
      }

      onStart(text, questions, mode, count);
    } catch (e: any) {
      setError(e?.message || "Ошибка чтения файла");
    } finally {
      setReading(false);
    }
  };

  return (
    <div className="card">
      <h2>
        <svg className="question-decor" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
        Выберите и загрузите файл
      </h2>

      <div style={{ marginBottom: "16px", padding: "14px", background: "#f5f3ff", borderRadius: "12px", border: "1px solid var(--border)" }}>
        <label style={{ display: "block", fontSize: "0.9rem", color: "#7e3d9b", marginBottom: "10px", fontWeight: "600" }}>Источник вопросов:</label>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setMode("methodology")}
            className={`mode-btn ${mode === "methodology" ? "active" : ""}`}
            style={{ flex: 1, padding: "12px", textAlign: "left", fontSize: "0.9rem", fontWeight: "600", background: mode === "methodology" ? "var(--primary)" : "#f5f3ff", color: mode === "methodology" ? "#fff" : "#4c1d6e", border: "1px solid " + (mode === "methodology" ? "var(--primary)" : "var(--border)"), borderRadius: "10px", cursor: "pointer" }}
          >
            Методичка (генерация вопросов)
          </button>
          <button
            onClick={() => setMode("questions")}
            className={`mode-btn ${mode === "questions" ? "active" : ""}`}
            style={{ flex: 1, padding: "12px", textAlign: "left", fontSize: "0.9rem", fontWeight: "600", background: mode === "questions" ? "var(--primary)" : "#f5f3ff", color: mode === "questions" ? "#fff" : "#4c1d6e", border: "1px solid " + (mode === "questions" ? "var(--primary)" : "var(--border)"), borderRadius: "10px", cursor: "pointer" }}
          >
            Список вопросов с ответами
          </button>
        </div>
      </div>

      {mode === "questions" && (
        <div style={{ marginBottom: "16px", padding: "14px", background: "#fff7ed", borderRadius: "12px", border: "1px solid #fdba74" }}>
          <p style={{ margin: "0 0 8px 0", fontSize: "0.9rem", color: "#7c2d12", fontWeight: "600" }}>Формат файла (.txt):</p>
          <div style={{ background: "#fef3c7", padding: "12px", borderRadius: "8px", fontSize: "0.85rem", color: "#713f12", fontFamily: "monospace", overflowX: "auto" }}>
            1. Как дела? Хорошо +, огурец, банан, груша<br />
            2. Столица Франции? Париж +, Лондон, Берлин, Мадрид<br />
            3. 2+2? Четыре +, три, пять, шесть
          </div>
          <p style={{ margin: "8px 0 0 0", fontSize: "0.8rem", color: "#a16207" }}>Правильный ответ помечается знаком <b>+</b> сразу после слова.</p>
        </div>
      )}

      <input type="file" accept=".txt,.md,.docx,.pdf" onChange={handleChange} disabled={reading} />
      {file && <p style={{ margin: "8px 0", color: "#666" }}>{file.name}</p>}

      <div style={{ margin: "12px 0", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <label style={{ fontSize: "0.9rem", color: "#7e3d9b" }}>Количество вопросов:</label>
        <span style={{ fontWeight: "600", color: "#4c1d6e", minWidth: "24px" }}>{count}</span>
        <input
          type="range"
          min="1"
          max="100"
          value={count}
          onChange={(e) => {
            const v = parseInt(e.target.value, 10);
            setCount(v);
            setCountInput(String(v));
          }}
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

      {error && <p style={{ color: "red", margin: "8px 0" }}>{error}</p>}
      <button onClick={handleRead} disabled={!file || reading}>
        {reading ? "Обрабатываю…" : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", verticalAlign: "middle" }}>
              <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
              <path d="M2 17l10 5 10-5"></path>
              <path d="M2 12l10 5 10-5"></path>
            </svg>
            {mode === "questions" ? "Загрузить вопросы" : "Сгенерировать тест"}
          </>
        )}
      </button>
    </div>
  );
}
