export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: string[];
  /** Index into `choices`. */
  answer: number;
  explanation: string;
}

export interface ModuleProgress {
  lessonsDone: string[];
  /** Best quiz score so far, or `null` before the first attempt. */
  bestScore: number | null;
}

export interface AcademyProgress {
  version: 1;
  modules: Record<string, ModuleProgress>;
}

/** Correct answers needed to pass a module quiz. */
export const PASS_SCORE = 2;

export function emptyProgress(): AcademyProgress {
  return { version: 1, modules: {} };
}

function moduleOf(progress: AcademyProgress, moduleId: string): ModuleProgress {
  return progress.modules[moduleId] ?? { lessonsDone: [], bestScore: null };
}

export function markLessonDone(progress: AcademyProgress, moduleId: string, lessonId: string): AcademyProgress {
  const current = moduleOf(progress, moduleId);
  if (current.lessonsDone.includes(lessonId)) return progress;
  return {
    ...progress,
    modules: { ...progress.modules, [moduleId]: { ...current, lessonsDone: [...current.lessonsDone, lessonId] } },
  };
}

/** Number of answers that match. Unanswered questions count as wrong. */
export function scoreQuiz(questions: readonly QuizQuestion[], answers: readonly (number | null)[]): number {
  return questions.reduce((score, question, index) => (answers[index] === question.answer ? score + 1 : score), 0);
}

export function recordQuiz(progress: AcademyProgress, moduleId: string, score: number): AcademyProgress {
  const current = moduleOf(progress, moduleId);
  const bestScore = current.bestScore === null ? score : Math.max(current.bestScore, score);
  return { ...progress, modules: { ...progress.modules, [moduleId]: { ...current, bestScore } } };
}

export function lessonsDone(progress: AcademyProgress, moduleId: string): number {
  return moduleOf(progress, moduleId).lessonsDone.length;
}

export function isModuleComplete(progress: AcademyProgress, moduleId: string, lessonIds: readonly string[]): boolean {
  const current = moduleOf(progress, moduleId);
  return lessonIds.every((id) => current.lessonsDone.includes(id)) && (current.bestScore ?? 0) >= PASS_SCORE;
}

function isModuleProgress(value: unknown): value is ModuleProgress {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    Array.isArray(record.lessonsDone) &&
    record.lessonsDone.every((id) => typeof id === "string") &&
    (record.bestScore === null || (Number.isInteger(record.bestScore) && (record.bestScore as number) >= 0))
  );
}

export function isAcademyProgress(value: unknown): value is AcademyProgress {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    record.version === 1 &&
    typeof record.modules === "object" &&
    record.modules !== null &&
    !Array.isArray(record.modules) &&
    Object.values(record.modules).every(isModuleProgress)
  );
}
