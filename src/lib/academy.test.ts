import { describe, expect, it } from "vitest";
import { MODULES } from "../data/modules.ts";
import {
  emptyProgress,
  isAcademyProgress,
  isModuleComplete,
  lessonsDone,
  markLessonDone,
  PASS_SCORE,
  recordQuiz,
  scoreQuiz,
} from "./academy.ts";
import { betVsInvest, HOUSE_EDGE } from "./betting.ts";

const module = MODULES[0];
if (!module) throw new Error("No modules defined.");
const lessonIds = module.lessons.map((lesson) => lesson.id);

describe("module data", () => {
  it("gives every module 3 to 4 lessons, a 3-question quiz, and valid answers", () => {
    for (const item of MODULES) {
      expect(item.lessons.length).toBeGreaterThanOrEqual(3);
      expect(item.lessons.length).toBeLessThanOrEqual(4);
      expect(item.quiz).toHaveLength(3);
      for (const question of item.quiz) expect(question.choices[question.answer]).toBeDefined();
      expect(item.lessons.filter((lesson) => lesson.widget)).toHaveLength(1);
    }
  });
});

describe("quiz scoring", () => {
  it("counts matching answers and treats blanks as wrong", () => {
    const correct = module.quiz.map((question) => question.answer);
    expect(scoreQuiz(module.quiz, correct)).toBe(3);
    expect(scoreQuiz(module.quiz, [null, null, null])).toBe(0);
    expect(scoreQuiz(module.quiz, [correct[0] ?? 0, null, -1])).toBe(1);
  });
});

describe("academy progress", () => {
  it("records lessons once", () => {
    let progress = markLessonDone(emptyProgress(), module.id, "what-is-ev");
    const again = markLessonDone(progress, module.id, "what-is-ev");
    expect(again).toBe(progress);
    progress = markLessonDone(progress, module.id, "house-edge");
    expect(lessonsDone(progress, module.id)).toBe(2);
  });

  it("keeps the best quiz score", () => {
    let progress = recordQuiz(emptyProgress(), module.id, 3);
    progress = recordQuiz(progress, module.id, 1);
    expect(progress.modules[module.id]?.bestScore).toBe(3);
  });

  it("completes a module only with every lesson and a passing score", () => {
    let progress = emptyProgress();
    for (const id of lessonIds) progress = markLessonDone(progress, module.id, id);
    expect(isModuleComplete(progress, module.id, lessonIds)).toBe(false);
    progress = recordQuiz(progress, module.id, PASS_SCORE - 1);
    expect(isModuleComplete(progress, module.id, lessonIds)).toBe(false);
    progress = recordQuiz(progress, module.id, PASS_SCORE);
    expect(isModuleComplete(progress, module.id, lessonIds)).toBe(true);
    expect(isAcademyProgress(progress)).toBe(true);
  });
});

describe("bet vs. invest", () => {
  it("loses the house edge on betting and grows when investing", () => {
    const points = betVsInvest(10_000, 5);
    const last = points.at(-1);
    expect(points).toHaveLength(6);
    expect(last?.deposited).toBe(10_000 * 52 * 5);
    expect(last?.betting).toBe(Math.round(10_000 * 52 * 5 * (1 - HOUSE_EDGE)));
    expect(last?.investing).toBeGreaterThan(2_900_000);
  });
});
