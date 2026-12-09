import { useCallback, useState } from "react";
import { emptyProgress, markLessonDone, recordQuiz, type AcademyProgress } from "../lib/academy.ts";
import { loadAcademy, saveAcademy } from "../lib/storage.ts";

export function useAcademyProgress() {
  const [progress, setProgress] = useState<AcademyProgress>(() => loadAcademy(emptyProgress()));

  const change = useCallback((update: (current: AcademyProgress) => AcademyProgress) => {
    setProgress((current) => {
      const next = update(current);
      if (next !== current) saveAcademy(next);
      return next;
    });
  }, []);

  return {
    progress,
    completeLesson: (moduleId: string, lessonId: string) => change((current) => markLessonDone(current, moduleId, lessonId)),
    submitQuiz: (moduleId: string, score: number) => change((current) => recordQuiz(current, moduleId, score)),
  };
}
