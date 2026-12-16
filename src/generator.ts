import type { Question } from "./types";

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);
}

function extractKeyTerms(sentence: string): string[] {
  const words = sentence
    .split(/\s+/)
    .map((w) => w.replace(/^[.,!?;:"'()«»]+|[.,!?;:"'()«»]+$/g, ""))
    .filter((w) => w.length > 4);

  const terms = new Set<string>();
  for (const w of words) {
    const lower = w.toLowerCase();
    if (/[А-ЯA-Z]/.test(w[0])) {
      terms.add(w);
    } if (lower.length > 6 && !/^(этот|тот|такой|какой|который|при|над|под|без|для|из|от|до|с|во|во)$/i.test(lower)) {
      terms.add(w);
    }
  }
  return Array.from(terms);
}

export function generateQuestions(text: string, count = 10): Question[] {
  const sentences = splitSentences(text);
  const allTerms = new Set<string>();

  const candidates: { sentence: string; term: string }[] = [];
  for (const s of sentences) {
    const terms = extractKeyTerms(s);
    for (const t of terms) {
      allTerms.add(t);
      candidates.push({ sentence: s, term: t });
    }
  }

  // shuffle candidates for variety
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const questions: Question[] = [];
  const usedSentences = new Set<string>();

  for (const { sentence, term } of candidates) {
    if (questions.length >= count) break;
    if (usedSentences.has(sentence)) continue;

    const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escapedTerm}\\b`, "i");
    if (!regex.test(sentence)) continue;

    const questionText = sentence.replace(regex, "________");
    usedSentences.add(sentence);

    const allDistractors = Array.from(allTerms)
      .filter((t) => t.toLowerCase() !== term.toLowerCase());

    // shuffle distractors per question so they vary
    for (let i = allDistractors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allDistractors[i], allDistractors[j]] = [allDistractors[j], allDistractors[i]];
    }

    const distractors = allDistractors.slice(0, 3);

    const options = [term, ...distractors].map((o) => o.toLowerCase());
    while (options.length < 4) {
      options.push(`Вариант ${options.length + 1}`);
    }

    // shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    const lowerTerm = term.toLowerCase();
    questions.push({
      id: questions.length + 1,
      text: questionText,
      options,
      correctIndex: options.indexOf(lowerTerm),
    });
  }

  return questions;
}
