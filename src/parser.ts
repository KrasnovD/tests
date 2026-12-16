import type { Question } from "./types";

export function parseQuestionsList(text: string, count?: number): Question[] {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const questions: Question[] = [];
  let id = 1;

  for (const line of lines) {
    const match = line.match(/^(\d+)\.\s*(.+)$/);
    if (!match) continue;

    const rest = match[2];

    const questionTextMatch = rest.match(/^(.*?[?!?])\s+(.+)$/s);
    if (!questionTextMatch) continue;

    const questionText = questionTextMatch[1].trim();
    const answersPart = questionTextMatch[2].trim();

    const answerParts = answersPart.split(",").map((p) => p.trim()).filter(Boolean);

    const options: string[] = [];
    let correctText = "";

    answerParts.forEach((part) => {
      const isCorrect = part.endsWith("+");
      const clean = part.replace(/\+$/, "").trim();
      options.push(clean);
      if (isCorrect) correctText = clean;
    });

    if (options.length < 2 || !correctText) continue;

    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    const correctIndex = options.indexOf(correctText);

    questions.push({
      id: id++,
      text: questionText,
      options,
      correctIndex,
    });
  }

  // Shuffle questions randomly
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }

  // Apply count limit
  if (count && questions.length > count) {
    questions.length = count;
  }

  return questions;
}
