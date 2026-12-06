import type { QuizQuestion } from './quiz-types';

/**
 * Moves each correct answer so that, across a quiz, answers are spread evenly
 * over A, B, C and D instead of mostly sitting in one position. The order is
 * fixed for each quiz (the same for every visitor, the page text and the
 * printed worksheet), and the other options keep their order.
 *
 * Questions whose options form an ordered list (numbers such as "About 50%",
 * "About 25%") are left as written, so their scale still reads in order.
 */
export function balanceAnswers(questions: QuizQuestion[], salt: string): QuizQuestion[] {
  let seed = [...salt].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const shuffled = (n: number) => {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const ordered = (options: string[]) => options.every((o) => /^(about |around |roughly |~|−|-|\+)?\d/i.test(o.trim()));

  // Positions are dealt from shuffled decks of A–D, so they stay balanced
  let deck: number[] = [];
  return questions.map((q) => {
    const n = q.options.length;
    if (n < 3 || ordered(q.options)) return q;
    if (!deck.length) deck = shuffled(4);
    let target = deck.shift()!;
    if (target >= n) target = Math.floor(rand() * n);
    const others = q.options.filter((_, i) => i !== q.answer);
    const options = [...others.slice(0, target), q.options[q.answer], ...others.slice(target)];
    return { ...q, options, answer: target };
  });
}
